/* 업무편람 서식 채우기 엔진 (2026-12-24)
   - 원본 HWPX(서식별로 나눈 파일)의 XML 안 글자만 바꿔 저장한다. 글꼴·칸 크기·선·정렬은 그대로 둔다.
   - 화면에는 원본 XML을 읽어 비슷한 모양으로 그리고, 문단을 눌러 바로 고친다.
   - 모두 브라우저 안에서 처리하고 외부로 보내지 않는다. */
(function (global) {
  'use strict';
  const NS_HP = 'http://www.hancom.co.kr/hwpml/2011/paragraph';
  const HU = 75; // HWPUNIT → px (7200/inch, 96px/inch)

  /* ---------- zip 읽기·쓰기 ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  async function streamBytes(u8, stream) { const s = new Blob([u8]).stream().pipeThrough(stream); return new Uint8Array(await new Response(s).arrayBuffer()); }
  const inflateRaw = u8 => streamBytes(u8, new DecompressionStream('deflate-raw'));
  const deflateRaw = u8 => streamBytes(u8, new CompressionStream('deflate-raw'));
  async function unzip(buf) {
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1; for (let i = u8.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('zip 형식이 아닙니다');
    const cnt = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    const out = []; const dec = new TextDecoder();
    for (let k = 0; k < cnt; k++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
      const ln = dv.getUint16(off + 26, true), lx = dv.getUint16(off + 28, true);
      const raw = u8.subarray(off + 30 + ln + lx, off + 30 + ln + lx + csize);
      out.push({ name, data: method === 0 ? raw.slice() : await inflateRaw(raw) });
      p += 46 + nlen + xlen + clen;
    }
    return out;
  }
  async function zip(entries) { // entries: [{name, data:Uint8Array|string, store}]
    const enc = new TextEncoder(); const parts = []; const cd = []; let off = 0;
    for (const e of entries) {
      const data = typeof e.data === 'string' ? enc.encode(e.data) : e.data;
      const name = enc.encode(e.name); const crc = crc32(data);
      const comp = e.store ? data : await deflateRaw(data); const method = e.store ? 0 : 8;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, method, true);
      lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, comp.length, true); lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, comp);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, method, true);
      ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, comp.length, true); ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
      cd.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + comp.length;
    }
    const cdSize = cd.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...cd, new Uint8Array(end.buffer)], { type: 'application/hwp+zip' });
  }
  function b64ToBytes(b64) { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

  /* ---------- 머리(header.xml) 읽기: 글자 모양·문단 모양·테두리 ---------- */
  const kids = (el, name) => { const a = []; if (!el) return a; for (let c = el.firstElementChild; c; c = c.nextElementSibling) if (!name || c.localName === name) a.push(c); return a; };
  const kid = (el, name) => { if (!el) return null; for (let c = el.firstElementChild; c; c = c.nextElementSibling) if (c.localName === name) return c; return null; };
  const num = (v, d = 0) => { const n = parseFloat(v); return isNaN(n) ? d : n; };
  function parseHeader(xml) {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const fonts = {}; // HANGUL 글꼴
    doc.querySelectorAll('fontface').forEach(ff => { if (ff.getAttribute('lang') === 'HANGUL') kids(ff, 'font').forEach(f => { fonts[f.getAttribute('id')] = f.getAttribute('face'); }); });
    const charPr = {}; doc.querySelectorAll('charPr').forEach(c => {
      const fr = kid(c, 'fontRef'), sp = kid(c, 'spacing'), ul = kid(c, 'underline'), rt = kid(c, 'ratio');
      charPr[c.getAttribute('id')] = {
        size: num(c.getAttribute('height'), 1000) / 100, color: c.getAttribute('textColor') || '#000000',
        bold: !!kid(c, 'bold'), italic: !!kid(c, 'italic'), underline: ul && ul.getAttribute('type') && ul.getAttribute('type') !== 'NONE',
        face: fr ? fonts[fr.getAttribute('hangul')] || '' : '', spacing: sp ? num(sp.getAttribute('hangul')) : 0, ratio: rt ? num(rt.getAttribute('hangul'), 100) : 100,
        shade: c.getAttribute('shadeColor')
      };
    });
    const paraPr = {}; doc.querySelectorAll('paraPr').forEach(p => {
      const al = kid(p, 'align'); let mg = kid(p, 'margin'), ls = kid(p, 'lineSpacing');
      const sw = kid(p, 'switch'); // 한글 2016 이후 값은 hp:switch 안 default 에 있음
      if (!mg && sw) { const def = kid(sw, 'default'); mg = kid(def, 'margin'); ls = ls || kid(def, 'lineSpacing'); }
      const mv = n => { const e = mg && kid(mg, n); return e ? num(e.getAttribute('value')) : 0; };
      paraPr[p.getAttribute('id')] = {
        align: al ? al.getAttribute('horizontal') : 'JUSTIFY', left: mv('left'), right: mv('right'), indent: mv('intent'), prev: mv('prev'), next: mv('next'),
        lsType: ls ? ls.getAttribute('type') : 'PERCENT', lsVal: ls ? num(ls.getAttribute('value'), 160) : 160
      };
    });
    const borderFill = {}; doc.querySelectorAll('borderFill').forEach(b => {
      const side = n => { const e = kid(b, n); if (!e) return null; return { type: e.getAttribute('type'), width: e.getAttribute('width'), color: e.getAttribute('color') }; };
      const wb = b.querySelector('winBrush');
      borderFill[b.getAttribute('id')] = { left: side('leftBorder'), right: side('rightBorder'), top: side('topBorder'), bottom: side('bottomBorder'),
        fill: wb && wb.getAttribute('faceColor') && wb.getAttribute('faceColor') !== 'none' ? wb.getAttribute('faceColor') : null };
    });
    return { charPr, paraPr, borderFill };
  }

  /* ---------- 문단 글자 모델 ---------- */
  const isHp = (el, n) => el && el.namespaceURI === NS_HP && el.localName === n;
  function runTextOf(run) { // run 바로 아래 hp:t 들의 글자 (탭 → \t)
    let s = '';
    for (let c = run.firstChild; c; c = c.nextSibling) {
      if (!isHp(c, 't')) continue;
      for (let k = c.firstChild; k; k = k.nextSibling) {
        if (k.nodeType === 3) s += k.nodeValue;
        else if (k.localName === 'tab') s += '\t';
        else if (k.localName === 'lineBreak') s += '\u2028';
        else if (k.localName === 'nbSpace') s += '\u00a0';
        else if (k.localName === 'fwSpace') s += '\u3000';
      }
    }
    return s;
  }
  function setRunText(run, text) {
    const doc = run.ownerDocument; const ts = kids(run, 't');
    let tabProto = null; ts.forEach(t => { const tb = t.getElementsByTagNameNS(NS_HP, 'tab')[0]; if (tb && !tabProto) tabProto = tb; });
    const ref = ts.length ? ts[0] : null; const nt = doc.createElementNS(NS_HP, 'hp:t');
    const pieces = text.split(/(\t|\u2028)/);
    for (const pc of pieces) {
      if (pc === '\t') { const tb = tabProto ? tabProto.cloneNode(false) : doc.createElementNS(NS_HP, 'hp:tab'); if (!tabProto) { tb.setAttribute('width', '4000'); tb.setAttribute('leader', '0'); tb.setAttribute('type', '1'); } nt.appendChild(tb); }
      else if (pc === '\u2028') nt.appendChild(doc.createElementNS(NS_HP, 'hp:lineBreak'));
      else if (pc) nt.appendChild(doc.createTextNode(pc));
    }
    if (ref) run.insertBefore(nt, ref); else run.appendChild(nt);
    ts.forEach(t => run.removeChild(t));
  }

  /* 자동 채우기 규칙 적용 (run 단위) */
  function applyRules(text, rules, vals, ok) {
    let s = text;
    for (const r of rules) {
      const v = vals[r.key]; if (v == null || v === '') continue;
      if (ok && !ok(r)) continue;
      s = s.replace(r.re, typeof r.to === 'function' ? (...m) => r.to(v, ...m) : r.to.replace(/\{v\}/g, v));
    }
    return s;
  }
  // 고친 문단 글자를 run 들에 나눠 넣기: 같은 앞·뒤는 그대로, 바뀐 가운데는 바뀐 곳이 시작한 run 에
  function distribute(base, text) {
    const joined = base.join('');
    if (joined === text) return base.slice();
    let pre = 0; const max = Math.min(joined.length, text.length);
    while (pre < max && joined[pre] === text[pre]) pre++;
    let suf = 0; while (suf < max - pre && joined[joined.length - 1 - suf] === text[text.length - 1 - suf]) suf++;
    const out = base.slice(); let pos = 0, startRun = -1, endRun = -1;
    const cut = [];
    for (let i = 0; i < base.length; i++) { cut.push([pos, pos + base[i].length]); pos += base[i].length; }
    const a = pre, b = joined.length - suf; // joined[a,b) → text[pre, text.length-suf)
    for (let i = 0; i < cut.length; i++) { if (startRun < 0 && (a < cut[i][1] || (a === cut[i][1] && (i === cut.length - 1 || base[i].length)))) startRun = i; }
    if (startRun < 0) startRun = cut.length - 1;
    for (let i = cut.length - 1; i >= 0; i--) { if (b > cut[i][0] || i === startRun) { endRun = i; break; } }
    if (endRun < startRun) endRun = startRun;
    const mid = text.slice(pre, text.length - suf);
    for (let i = startRun; i <= endRun; i++) {
      const [s0, e0] = cut[i]; let t = '';
      if (i === startRun) t += base[i].slice(0, Math.max(0, a - s0)) + mid;
      if (i === endRun) t += base[i].slice(Math.max(0, b - s0));
      out[i] = t;
    }
    return out;
  }

  // 예시 자리 꼴: 전자우편 · ○○ · 전화(063-000-0000) · 0 이 둘 이상 이어진 자리(000동·00,000원) · 0년/0명 같은 한 자리 0
  const EX_SRC = '[^\\s@:()]*@[^\\s@]+\\.[A-Za-z.]+|○+(?:\\s*○)*|0\\d{1,2}-[0○]{3,4}-[0○]{4}|0[0,.]*0(?!\\d|,\\d)|0(?=\\s*[년명개월일회조호시])';
  const CK_SRC = '□|■|\\[ {0,2}\\]|\\[√\\]';
  const exOk = (t, m, off) => !/^0/.test(m) || !/[\d,.]/.test(t.charAt(off - 1));
  // 모든 값 이름에 같은 표시를 넣어 보는 용도(규칙이 닿는 문단 찾기)
  const ALLKEYS = new Proxy({}, { get: (o, k) => typeof k === 'string' ? '\u0001' : undefined });
  /* ---------- 서식 문서 ---------- */
  class FormDoc {
    constructor(files, header, cfg) {
      this.files = files; this.header = header; this.cfg = cfg || {};
      const sec = files.find(f => f.name === 'Contents/section0.xml');
      this.secXml = new TextDecoder().decode(sec.data);
      this.doc = new DOMParser().parseFromString(this.secXml, 'application/xml');
      if (this.doc.getElementsByTagName('parsererror').length) throw new Error('서식 XML을 읽지 못했습니다');
      this.overrides = new Map(); // hp:p → 고친 글자(\n 포함)
      this.images = {};
      files.forEach(f => { const m = f.name.match(/^BinData\/(.+)\.(\w+)$/); if (m) this.images[m[1]] = URL.createObjectURL(new Blob([f.data], { type: 'image/' + (m[2] === 'jpg' ? 'jpeg' : m[2]) })); });
      const secPr = this.doc.getElementsByTagNameNS(NS_HP, 'pagePr')[0];
      const mg = secPr && kid(secPr, 'margin');
      this.page = { w: num(secPr && secPr.getAttribute('width'), 59528), h: num(secPr && secPr.getAttribute('height'), 84188), landscape: secPr && secPr.getAttribute('landscape') === 'NARROWLY',
        left: num(mg && mg.getAttribute('left'), 5669), right: num(mg && mg.getAttribute('right'), 5669), top: num(mg && mg.getAttribute('top'), 5669), bottom: num(mg && mg.getAttribute('bottom'), 4251) };
      if (this.page.landscape) { const t = this.page.w; this.page.w = this.page.h; this.page.h = t; }
      // "n번째로 나오는 자리"에만 넣는 규칙(예: 공문 아래 전화·전송이 같은 063-000-0000)
      this.nthRuns = new Map(); const allRuns = Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'run'));
      (this.cfg.rules || []).filter(r => r.nth).forEach(r => { let c = 0; const re = new RegExp(r.re.source); for (const run of allRuns) { if (re.test(runTextOf(run))) { c++; if (r.nth < 0) this.nthRuns.set(r, run); else if (c === r.nth) { this.nthRuns.set(r, run); break; } } } });
      // 문단 전체 글자에 거는 규칙(글자가 여러 run 으로 나뉜 줄): cfg.paraRules
      this.nthParas = new Map(); const allPs = Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'p'));
      (this.cfg.paraRules || []).filter(r => r.nth).forEach(r => { let c = 0; const re = new RegExp(r.re.source); for (const q of allPs) { if (re.test(this.runs(q).map(runTextOf).join(''))) { c++; if (c === r.nth) { this.nthParas.set(r, q); break; } } } });
      this.grow = new Map(); // 줄 늘리기 상태: 열쇠 → {tbl, tmpl:[본뜰 줄], groups:[[추가한 줄]], ext}
      // 원본 줄 번호로 정한 자리는 다른 표·묶음이 늘기 전에 미리 잡아 둠
      const tblsAll = Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'tbl'));
      (this.cfg.grow || []).forEach(g => { const t = tblsAll[g.t]; if (t && this.canGrow(t, g)) this.growState(t, g); });
      this.scanFields(tblsAll);
    }
    /* 칸 이름 옆 빈칸 찾기: 표에서 '이름 칸' 오른쪽 칸이 비어 있으면 쓸 자리로 본다.
       cfg.slots = [{key, lab: 정규식(빈칸·①번호·: 를 뺀 이름에 맞춤), nth, only, to}] 에 맞는 자리는 공통 값을 넣는다.
       fields = 서식마다 더 쓸 자리(칸 이름 옆 빈칸, '이름 :' 뒤가 빈 줄) */
    scanFields(tbls) {
      const ptext = p => this.runs(p).map(runTextOf).join('');
      const hasTbl = p => p.getElementsByTagNameNS(NS_HP, 'tbl').length > 0;
      const compact = s => s.replace(/[\s\u3000\u2460-\u2473\u24d0-\u24e9\u2776-\u277f:：]/g, '');
      const SKIP = /^(접수|접수번호|접수일|접수일시|접수일자|처리기간|처리기관(\(부서\))?|협조자|\(?경유\)?|수수료)$/;
      const okLabel = s => /[가-힣A-Za-z]/.test(s) && !/○|00|OO|^※|유의사항|작성요령/.test(s.trim()) && !SKIP.test(compact(s)) && !/^(\d+[년개명]?|무|명|명\/개|개)$/.test(compact(s));
      this.slotOf = new Map(); this.slotList = []; this.fields = []; const seen = new Set(); const cnt = new Map();
      const slots = this.cfg.slots || [];
      // 값처럼 보이는 글(예시 날짜·번호·금액·○○·홍길동 등): 칸 이름으로 쓰지 않는다
      const VAL = /\d{4}\s*[.\-]\s*\d{1,2}|\d{2,4}-\d{2,4}-\d{2,5}|@|[○◯]|0{2,}|\d{1,3}(,\d{3})+|^[\d\s,.~\-()]+$|^\d+\s*(개월|명|원|㎡|주)$|[A-Z]은행|홍길동|^\*+-/;
      const isEmpty = x => !x.t && !x.nest;
      const tidy = s => s.replace(/\s+/g, ' ').trim().replace(/(^|[\s(])((?:[가-힣] )+[가-힣])(?=[\s)]|$)/g, (m, p, q) => p + q.replace(/ /g, ''));
      const unit = /^(예금|원|명|개|천원|%|계)$/;
      const PIC = /^(위치도|현장사진|사진|도면)$/;
      const circled = /^[\u2460-\u2473\u24d0-\u24e9\u2776-\u277f\u3251-\u325f\u32b1-\u32bf]/;
      const pending = []; this.direct = [];
      tbls.forEach(tbl => {
        const cells = kids(tbl, 'tr').flatMap(tr => kids(tr, 'tc').map(tc => { const ca = kid(tc, 'cellAddr'), sp = kid(tc, 'cellSpan'), sub = kid(tc, 'subList'); const ps = kids(sub, 'p');
          return { tc, tr, sub, r: num(ca.getAttribute('rowAddr')), c: num(ca.getAttribute('colAddr')), cs: num(sp && sp.getAttribute('colSpan'), 1), rs: num(sp && sp.getAttribute('rowSpan'), 1), t: ps.map(ptext).join(' ').replace(/\s+/g, ' ').trim(), nest: ps.some(hasTbl) }; }));
        const rowOf = tr => cells.filter(x => x.tr === tr);
        const covers = (x, r, c) => x.r <= r && r < x.r + x.rs && x.c <= c && c < x.c + x.cs;
        // 같은 열 위쪽 첫 글자 칸(열 제목 후보)
        const above = x => cells.filter(y => y.r + y.rs <= x.r && y.c <= x.c && x.c < y.c + y.cs && !isEmpty(y)).sort((p, q) => q.r - p.r)[0];
        kids(tbl, 'tr').forEach(tr => {
          const info = rowOf(tr);
          info.forEach(a => {
            const txt = a.t;
            if (!txt || txt.length > 30 || a.nest) return;
            const b = info.find(x => x.c === a.c + a.cs); if (!b) return;
            const bps = kids(b.sub, 'p'); if (!bps.length || bps.some(p => ptext(p).trim() || hasTbl(p)) || !this.runs(bps[0]).length) return;
            const lab = compact(txt);
            for (const r of slots) if (r.lab.test(lab)) { const n = (cnt.get(r) || 0) + 1; cnt.set(r, n); if ((!r.nth || r.nth === n) && !this.slotOf.has(bps[0])) { this.slotOf.set(bps[0], r); this.slotList.push({ key: r.key, label: txt, p: bps[0] }); } }
            if (!okLabel(txt) || this.slotOf.has(bps[0]) || seen.has(bps[0])) return;
            seen.add(bps[0]);
            // 서식 위에서 바로 쓸 칸(위쪽 칸으로 꺼내지 않음): 뜻을 정할 수 없거나 비워도 되는 칸
            const hb = above(b); const hbT = hb ? compact(hb.t) : '';
            const first = cells.find(x => covers(x, a.r, 0));
            const left = info.find(x => x.c + x.cs === a.c);
            const sameCol = hb && hb.c === b.c && hb.cs === b.cs; const haImm = cells.find(y => y.r + y.rs === a.r && y.c === a.c && y.cs === a.cs);
            const why =
              lab === '비고' || hbT === '비고' ? '비고' :
              VAL.test(txt) || /교육감$/.test(lab) ? '값' :
              PIC.test(lab) ? '그림' :
              info.some(x => x.c === b.c + b.cs && isEmpty(x)) && !(first && compact(first.t) === '담당자') ? '여러 칸 표' :
              (left && left.rs === 1 && VAL.test(left.t) && !/^\d{1,2}$/.test(left.t) && (ll => !ll || VAL.test(ll.t))(info.find(x => x.c + x.cs === left.c))) || info.filter(x => x.c > b.c && VAL.test(x.t)).length >= 2 || (first && first !== a && VAL.test(first.t) && !/^\d{1,2}$/.test(first.t)) || (sameCol && hb.r + hb.rs === b.r && VAL.test(hb.t) && !(haImm && haImm.t && !VAL.test(haImm.t))) ? '예시 줄' : '';
            if (why) { this.direct.push({ label: tidy(txt), raw: txt, why, p: bps[0] }); return; }
            // 이름: [줄 묶음 제목] · 칸 이름 · [열 제목]
            const head = first && first !== a && first.c + first.cs <= a.c && first.t && (first.rs > 1 || /^\d{1,2}$/.test(first.t)) && !circled.test(txt) ? tidy(first.t) : '';
            const ha = above(a); const hbN = hb ? tidy(hb.t) : '';
            const colH = sameCol && txt.length <= 12 && !circled.test(txt) && hbN.length <= 12 && (hbN.match(/[가-힣]/g) || []).length >= 2 && !/[:：\[\]□■]|^\(|년 ?월/.test(hbN) && !unit.test(compact(hbN)) && !VAL.test(hbN) && ha && ha.r === hb.r && ha !== hb && /^(기관명|구분|항목|종별|종류|과목|직위|직명)$/.test(compact(ha.t)) ? hbN : '';
            const name = tidy(txt); let label = name;
            if (head && /^\d{1,2}$/.test(head)) label = name + ' (' + head + ')'; else if (head && compact(head) !== compact(name)) label = head + ' · ' + name;
            if (colH && compact(colH) !== compact(name)) label += ' · ' + colH;
            pending.push({ label, raw: txt, p: bps[0], kind: 'cell' });
          });
        });
      });
      // 같은 이름이 또 나오면 차례 번호를 붙여 구별
      const dupN = new Map(); pending.forEach(f => dupN.set(f.label, (dupN.get(f.label) || 0) + 1));
      const k = new Map(); pending.forEach(f => { if (dupN.get(f.label) > 1) { const i = (k.get(f.label) || 0) + 1; k.set(f.label, i); f.label += ' (' + i + ')'; } this.fields.push(f); });
      Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'p')).forEach(p => {
        if (seen.has(p) || hasTbl(p)) return; const t = ptext(p); const m = t.match(/^\s*([^:：\t]{1,16}?)\s*[:：]\s*$/);
        if (m && okLabel(m[1]) && !this.isKeyPara(p)) this.fields.push({ label: m[1].replace(/\s+/g, ' '), p, kind: 'colon', prefix: t.replace(/\s*$/, '') + ' ' });
      });
    }
    isKeyPara(p) { const raw = this.runs(p).map(runTextOf).join(''); return this.baseTexts(p, ALLKEYS).join('') !== raw; }
    // 이 값 이름이 들어가는 문단들
    keyParas(key) {
      this._kp = this._kp || new Map(); if (this._kp.has(key)) return this._kp.get(key);
      const v = { [key]: '\u0001' }; const ps = Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'p')).filter(p => this.baseTexts(p, v).join('').includes('\u0001'));
      this._kp.set(key, ps); return ps;
    }
    ownEdit(key) { return this.keyParas(key).some(p => this.overrides.has(p)); }
    clearOwn(key) { this.keyParas(key).forEach(p => this.overrides.delete(p)); }
    fieldValue(fd, vals) {
      const { runs, extra } = this.finalTexts(fd.p, vals); const t = runs.join('') + (extra.length ? '\n' + extra.join('\n') : '');
      if (fd.kind === 'cell') return t;
      const pre = fd.prefix.trim(); return t.startsWith(pre) ? t.slice(pre.length).trim() : t;
    }
    setField(fd, v) {
      if (!v) this.overrides.delete(fd.p);
      else this.overrides.set(fd.p, fd.kind === 'cell' ? v : fd.prefix + v);
    }
    remaining(vals) { return this.fields.filter(fd => !this.fieldValue(fd, vals).trim()); }
    // 예시 자리 찾기: 서식마다 정한 실제 같은 예시(cfg.ex) + ○○·000·전화·전자우편 꼴 | 체크 칸
    phRe() {
      if (!this._phRe) { const ex = (this.cfg.ex || []).map(r => r.source); this._phRe = new RegExp('(' + ex.concat([EX_SRC]).join('|') + ')|(' + CK_SRC + ')', 'g'); }
      this._phRe.lastIndex = 0; return this._phRe;
    }
    // 아직 남은 예시 자리 수(받기 전 안내용)
    examplesLeft(vals) {
      const re = this.phRe(); let n = 0; const count = t => t && t.replace(re, (m, g, ck, off) => { if (g && exOk(t, m, off)) n++; return m; });
      Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'p')).forEach(p => { if (this.overrides.has(p)) count(this.overrides.get(p)); else this.finalTexts(p, vals).runs.forEach(count); });
      return n;
    }
    runs(p) { return kids(p, 'run'); }
    usedKeys() { const all = Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'run')).map(runTextOf); const ks = new Set(); (this.cfg.rules || []).forEach(r => { const re = new RegExp(r.re.source); if (all.some(t => re.test(t))) ks.add(r.key); }); this.slotOf.forEach(r => ks.add(r.key));
      const ptx = Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'p')).map(q => this.runs(q).map(runTextOf).join(''));
      (this.cfg.paraRules || []).forEach(r => { const re = new RegExp(r.re.source); if (ptx.some(t => re.test(t))) ks.add(r.key); });
      return ks; }
    baseTexts(p, vals) {
      const t = this.runs(p).map(r => applyRules(runTextOf(r), this.cfg.rules || [], vals || {}, rule => !rule.nth || (this.nthRuns.get(rule) === r)));
      const prs = this.cfg.paraRules || [];
      if (prs.length && t.length) {
        const j = t.join(''); const k = applyRules(j, prs, vals || {}, rule => !rule.nth || this.nthParas.get(rule) === p);
        if (k !== j) return distribute(t, k);
      }
      const sr = this.slotOf && this.slotOf.get(p); const v = sr && vals && vals[sr.key];
      if (v && t.length) t[0] += sr.to ? sr.to.replace(/\{v\}/g, v) : v; // 칸 이름 옆 빈칸
      return t;
    }
    finalTexts(p, vals) { // run 별 최종 글자 + 덧붙은 줄
      const base = this.baseTexts(p, vals);
      if (!this.overrides.has(p)) return { runs: base, extra: [] };
      const lines = this.overrides.get(p).split('\n');
      return { runs: distribute(base, lines[0]), extra: lines.slice(1) };
    }
    hasText(p) { return this.runs(p).some(r => kids(r, 't').length) || !this.runs(p).some(r => r.firstElementChild); }

    /* 표 줄 늘리기: 본뜰 줄(한 줄 또는 여러 줄 묶음)을 복사해 그 묶음 바로 아래에 빈 줄로 넣는다.
       위에서 내려오는 세로 병합 칸은 같이 늘리고, 줄 번호(rowAddr)·표 높이를 맞춘다. sp = {s, e} (원본 줄 번호) */
    growState(tbl, sp) {
      const key = this.tid(tbl) + ':' + sp.s + ':' + sp.e;
      let st = this.grow.get(key);
      if (!st) { const trs = kids(tbl, 'tr'); st = { key, tbl, tmpl: trs.slice(sp.s, sp.e + 1), groups: [] }; this.grow.set(key, st); }
      return st;
    }
    tid(tbl) { if (!this._tid) { this._tid = new WeakMap(); this._tn = 0; } if (!this._tid.has(tbl)) this._tid.set(tbl, ++this._tn); return this._tid.get(tbl); }
    canGrow(tbl, sp) {
      if (sp == null) { const n = kids(tbl, 'tr').length; sp = { s: n - 1, e: n - 1 }; }
      const trs = kids(tbl, 'tr'); if (sp.e >= trs.length || sp.s < 0 || sp.s > sp.e) return false;
      if (this.grow.has(this.tid(tbl) + ':' + sp.s + ':' + sp.e)) return true;
      for (let i = sp.s; i <= sp.e; i++) for (const tc of kids(trs[i], 'tc')) { const rs = num(kid(tc, 'cellSpan').getAttribute('rowSpan'), 1); if (i + rs - 1 > sp.e) return false; }
      return true;
    }
    lastRowOf(st) { const g = st.groups[st.groups.length - 1]; return g ? g[g.length - 1] : st.tmpl[st.tmpl.length - 1]; }
    renumber(tbl) { kids(tbl, 'tr').forEach((tr, i) => kids(tr, 'tc').forEach(tc => kid(tc, 'cellAddr').setAttribute('rowAddr', String(i)))); tbl.setAttribute('rowCnt', String(kids(tbl, 'tr').length)); }
    addRow(tbl, sp) {
      if (sp == null) { const n = kids(tbl, 'tr').length; sp = { s: n - 1, e: n - 1 }; }
      const st = this.growState(tbl, sp);
      const after = this.lastRowOf(st); const trs = kids(tbl, 'tr'); const ins = trs.indexOf(after) + 1; const blockStart = ins - st.tmpl.length;
      let h = 0; const made = [];
      st.tmpl.forEach(src => {
        const nr = src.cloneNode(true); let rh = 0;
        kids(nr, 'tc').forEach(tc => {
          if (num(kid(tc, 'cellSpan').getAttribute('rowSpan'), 1) === 1) rh = Math.max(rh, num(kid(tc, 'cellSz').getAttribute('height')));
          const sub = kid(tc, 'subList'); const ps = kids(sub, 'p');
          ps.slice(1).forEach(p => sub.removeChild(p)); // 칸마다 문단 하나만 남김
          const p = ps[0]; kids(p, 'linesegarray').forEach(l => p.removeChild(l));
          kids(p, 'run').forEach((r, i) => { if (i > 0) p.removeChild(r); else kids(r, 't').forEach(t => r.removeChild(t)); });
        });
        h += rh; made.push(nr);
      });
      // 위에서 내려와 묶음의 마지막 줄을 덮는 세로 병합 칸은 새 줄까지 늘림
      const ext = [];
      trs.slice(0, blockStart).forEach((tr, i) => kids(tr, 'tc').forEach(tc => { const sp2 = kid(tc, 'cellSpan'); const rs = num(sp2.getAttribute('rowSpan'), 1); if (i + rs - 1 >= ins - 1) { sp2.setAttribute('rowSpan', String(rs + made.length)); const z = kid(tc, 'cellSz'); z.setAttribute('height', String(num(z.getAttribute('height')) + h)); ext.push(tc); } }));
      let ref = after.nextSibling; made.forEach(nr => tbl.insertBefore(nr, ref));
      // 쪽에서 나누지 않는 표(pageBreak NONE)는 줄이 늘면 아래가 잘리므로, 늘렸을 때만 줄 단위로 다음 쪽에 이어지게
      if (tbl.getAttribute('pageBreak') === 'NONE') { tbl.setAttribute('pageBreak', 'CELL'); made.pb = 'NONE'; }
      // 글자처럼 취급하는 표(treatAsChar)는 쪽을 넘지 못하고 통째로 다음 쪽으로 밀려 잘림 → 늘렸을 때만 문단에 붙은 표로 바꿔 쪽에서 나뉘게
      const pos = kid(tbl, 'pos'); if (pos && pos.getAttribute('treatAsChar') === '1') { pos.setAttribute('treatAsChar', '0'); made.inline = true; }
      this.renumber(tbl);
      const sz = kid(tbl, 'sz'); if (sz) sz.setAttribute('height', String(num(sz.getAttribute('height')) + h));
      made.h = h; made.ext = ext; st.groups.push(made);
    }
    removeAddedRow(tbl, sp) {
      if (sp == null) { const n = kids(tbl, 'tr').length; const g = [...this.grow.values()].filter(x => x.tbl === tbl && x.groups.length); if (!g.length) return false; return this.removeGroup(g[g.length - 1]); }
      const st = this.grow.get(this.tid(tbl) + ':' + sp.s + ':' + sp.e); return st ? this.removeGroup(st) : false;
    }
    removeGroup(st) {
      const g = st.groups.pop(); if (!g) return false; const tbl = st.tbl;
      g.forEach(tr => { kids(tr, 'tc').forEach(tc => kids(kid(tc, 'subList'), 'p').forEach(p => this.overrides.delete(p))); tbl.removeChild(tr); });
      g.ext.forEach(tc => { const sp2 = kid(tc, 'cellSpan'); sp2.setAttribute('rowSpan', String(num(sp2.getAttribute('rowSpan'), 1) - g.length)); const z = kid(tc, 'cellSz'); z.setAttribute('height', String(num(z.getAttribute('height')) - g.h)); });
      const sz = kid(tbl, 'sz'); if (sz) sz.setAttribute('height', String(num(sz.getAttribute('height')) - g.h));
      if (g.pb) tbl.setAttribute('pageBreak', g.pb);
      if (g.inline) kid(tbl, 'pos').setAttribute('treatAsChar', '1');
      this.renumber(tbl); return true;
    }
    get addedRows() { const a = []; this.grow.forEach(st => st.groups.forEach(g => a.push({ tbl: st.tbl, tr: g }))); return a; }

    /* ---------- 저장: 원본 XML 에 글자만 넣기 ---------- */
    async save(vals, blank) {
      const doc = this.doc.cloneNode(true);
      if (!blank) {
        const origPs = Array.from(this.doc.getElementsByTagNameNS(NS_HP, 'p'));
        const copyPs = Array.from(doc.getElementsByTagNameNS(NS_HP, 'p'));
        origPs.forEach((op, i) => {
          const cp = copyPs[i]; const runs = kids(cp, 'run'); const orig = runs.map(runTextOf);
          const { runs: fin, extra } = this.finalTexts(op, vals);
          let changed = false;
          runs.forEach((r, k) => { if (fin[k] !== orig[k]) { setRunText(r, fin[k]); changed = true; } });
          if (!runs.length && (fin.length || extra.length)) { /* 글자 칸 없는 문단은 건드리지 않음 */ }
          if (extra.length) {
            const lastRun = runs.filter(r => kids(r, 't').length || true).slice(-1)[0];
            const charRef = lastRun ? lastRun.getAttribute('charPrIDRef') : '0';
            let after = cp;
            extra.forEach(line => {
              const np = doc.createElementNS(NS_HP, 'hp:p');
              for (const at of Array.from(cp.attributes)) np.setAttribute(at.name, at.value);
              np.setAttribute('pageBreak', '0'); np.setAttribute('columnBreak', '0');
              const nr = doc.createElementNS(NS_HP, 'hp:run'); nr.setAttribute('charPrIDRef', charRef); np.appendChild(nr);
              setRunText(nr, line);
              after.parentNode.insertBefore(np, after.nextSibling); after = np;
            });
            changed = true;
          }
          if (changed) kids(cp, 'linesegarray').forEach(l => cp.removeChild(l)); // 줄 배치는 한글이 다시 계산
        });
      }
      let xml = new XMLSerializer().serializeToString(doc);
      if (!/^<\?xml/.test(xml)) xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>' + xml;
      const entries = this.files.map(f => ({ name: f.name, data: f.name === 'Contents/section0.xml' ? (blank ? this.secXml : xml) : f.data, store: f.name === 'mimetype' }));
      entries.sort((a, b) => (a.name === 'mimetype' ? -1 : b.name === 'mimetype' ? 1 : 0));
      return zip(entries);
    }

    /* ---------- 화면 그리기 ---------- */
    render(container, vals, opts = {}) {
      const H = this.header; const self = this; container.innerHTML = '';
      const paper = document.createElement('div'); paper.className = 'hx-paper';
      const pg = this.page; paper.style.width = (pg.w / HU) + 'px';
      paper.style.padding = `${pg.top / HU}px ${pg.right / HU}px ${pg.bottom / HU}px ${pg.left / HU}px`;
      container.appendChild(paper);
      const fontFamily = face => {
        const f = face || ''; const serif = /바탕|명조|Batang|Myeongjo|신명|궁서|함초롬바탕/.test(f);
        return `"${f}", ${serif ? '"HCR Batang", "Batang", "바탕", "Noto Serif KR", serif' : '"HCR Dotum", "Malgun Gothic", "맑은 고딕", "Dotum", sans-serif'}`;
      };
      const charStyle = id => {
        const c = H.charPr[id]; if (!c) return '';
        let s = `font-size:${(c.size * 96 / 72).toFixed(2)}px;font-family:${fontFamily(c.face)};color:${c.color};`;
        if (c.bold) s += 'font-weight:700;'; if (c.italic) s += 'font-style:italic;'; if (c.underline) s += 'text-decoration:underline;';
        if (c.spacing) s += `letter-spacing:${c.spacing / 100}em;`;
        return s;
      };
      const borderCss = (b) => {
        if (!b || !b.type || b.type === 'NONE') return 'none';
        const w = Math.max(1, Math.round(parseFloat(b.width) * 3.78 * 10) / 10);
        const st = /DOUBLE/.test(b.type) ? 'double' : /DASH/.test(b.type) ? 'dashed' : /DOT/.test(b.type) ? 'dotted' : 'solid';
        return `${st === 'double' ? Math.max(3, w) : w}px ${st} ${b.color || '#000'}`;
      };
      const phRe = this.phRe(); // 예시 자리 | 체크 칸
      const noteRe = opts.noteRe; // 저장 안 됨 안내를 붙일 칸 이름(주민등록번호 등)
      const renderParagraph = (p, host) => {
        const pp = H.paraPr[p.getAttribute('paraPrIDRef')] || {};
        const div = document.createElement('div'); div.className = 'hx-p';
        if (p.getAttribute('pageBreak') === '1' && host === paper && paper.childElementCount) { const br = document.createElement('div'); br.className = 'hx-pagebreak'; br.innerHTML = '<span>쪽 나눔</span>'; host.appendChild(br); }
        const al = { LEFT: 'left', RIGHT: 'right', CENTER: 'center', JUSTIFY: 'justify', DISTRIBUTE: 'justify', DISTRIBUTE_SPACE: 'justify' }[pp.align] || 'left';
        // 한글의 내어쓰기(들여쓰기 값이 음수)는 첫 줄이 왼쪽 여백에서 시작하고 둘째 줄부터 들어감 → CSS 에서는 왼쪽 여백을 그만큼 더함
        const hang = Math.max(0, -(pp.indent || 0));
        div.style.cssText = `text-align:${al};margin:${(pp.prev || 0) / HU / 2}px ${(pp.right || 0) / HU / 2}px ${(pp.next || 0) / HU / 2}px ${((pp.left || 0) + hang) / HU / 2}px;` +
          `text-indent:${(pp.indent || 0) / HU / 2}px;line-height:${pp.lsType === 'PERCENT' ? Math.max(1, (pp.lsVal || 160) / 100) : 1.6};`;
        if (pp.align === 'DISTRIBUTE') div.style.textAlignLast = 'justify';
        const runs = this.runs(p); const { runs: texts, extra } = this.finalTexts(p, vals);
        const objs = [];
        const edit = document.createElement('span'); edit.className = 'hx-edit';
        const firstChar = runs.length ? runs[0].getAttribute('charPrIDRef') : null;
        let hasTextSlot = false; const boxPara = /□/.test(runs.map(runTextOf).join(''));
        runs.forEach((r, k) => {
          for (let c = r.firstElementChild; c; c = c.nextElementSibling) {
            if (isHp(c, 'tbl') || isHp(c, 'pic') || isHp(c, 'rect') || isHp(c, 'container')) objs.push(c);
            if (isHp(c, 't')) hasTextSlot = true;
          }
          const t = texts[k]; if (!t) return;
          const sp = document.createElement('span'); sp.style.cssText = charStyle(r.getAttribute('charPrIDRef'));
          let last = 0; t.replace(phRe, (m, g, ck, off) => {
            if (ck && ck === '■' && !boxPara) return m; // 원래 있던 ■ 글머리는 그대로
            if (g && !exOk(t, m, off)) return m; // 다른 숫자에 붙은 0(2000년·100분의) 은 예시 아님
            if (off > last) sp.appendChild(document.createTextNode(t.slice(last, off)));
            const ph = document.createElement('span'); ph.textContent = m;
            if (ck) { ph.className = 'hx-chk' + (/■|√/.test(m) ? ' on' : ''); ph.contentEditable = 'false'; ph.title = '눌러서 표시/지우기'; } else ph.className = 'hx-ph';
            sp.appendChild(ph); last = off + m.length; return m; });
          if (last < t.length) sp.appendChild(document.createTextNode(t.slice(last)));
          edit.appendChild(sp);
        });
        if (extra.length) { const lastRun = runs[runs.length - 1]; const sp = document.createElement('span'); sp.style.cssText = charStyle(lastRun && lastRun.getAttribute('charPrIDRef')); sp.textContent = '\n' + extra.join('\n'); edit.appendChild(sp); }
        const onlyObjs = objs.length && !texts.join('') && !extra.length;
        if (!onlyObjs && runs.length) {
          if (!edit.childNodes.length) {
            edit.classList.add('hx-empty'); edit.style.cssText = charStyle(firstChar);
            // 칸 안의 문단이 모두 비어 있으면 입력칸으로 표시(빈 줄 띄우기용 문단은 표시 안 함)
            const sub = p.parentNode; if (sub && sub.localName === 'subList' && kids(sub, 'p').every(q => !this.finalTexts(q, vals).runs.join('') && !this.overrides.get(q))) edit.classList.add('hx-field');
          }
          edit.contentEditable = 'plaintext-only'; if (edit.contentEditable !== 'plaintext-only') edit.contentEditable = 'true';
          edit.spellcheck = false;
          edit.addEventListener('input', () => { const tx = edit.innerText.replace(/\r/g, '').replace(/\n$/, ''); self.overrides.set(p, tx); edit.classList.toggle('hx-empty', !tx); if (tx) edit.classList.remove('hx-field'); opts.onChange && opts.onChange(); });
          edit.addEventListener('click', e => {
            const ck = e.target.closest && e.target.closest('.hx-chk');
            if (ck) { const t0 = ck.textContent; ck.textContent = t0 === '□' ? '■' : t0 === '■' ? '□' : t0 === '[√]' ? '[  ]' : '[√]'; ck.classList.toggle('on', /■|√/.test(ck.textContent)); const tx = edit.innerText.replace(/\r/g, '').replace(/\n$/, ''); self.overrides.set(p, tx); opts.onChange && opts.onChange(); return; }
            const ph = e.target.closest && e.target.closest('.hx-ph'); if (ph) { const rg = document.createRange(); rg.selectNodeContents(ph); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); } });
          div.appendChild(edit);
          if (noteRe) { const all = texts.join(''); if (all.length < 40 && noteRe.test(all)) { const nt = document.createElement('span'); nt.className = 'hx-note noprint'; nt.textContent = '저장 안 됨'; nt.title = '이 칸에 넣은 값은 내려받는 한글 파일에만 들어가고 브라우저에는 저장되지 않아요.'; div.appendChild(nt); } }
        } else if (!objs.length) { div.innerHTML = '&#8203;'; }
        host.appendChild(div);
        objs.forEach(o => { if (isHp(o, 'tbl')) renderTable(o, host); else if (isHp(o, 'pic')) renderPic(o, host); });
      };
      const renderPic = (pic, host) => {
        const img = pic.getElementsByTagNameNS('http://www.hancom.co.kr/hwpml/2011/core', 'img')[0];
        const id = img && img.getAttribute('binaryItemIDRef'); const sz = kid(pic, 'curSz') || kid(pic, 'sz');
        if (!id || !this.images[id]) return;
        const im = document.createElement('img'); im.src = this.images[id]; im.alt = '';
        im.style.width = (num(sz.getAttribute('width')) / HU) + 'px'; im.style.height = (num(sz.getAttribute('height')) / HU) + 'px';
        const wrap = document.createElement('div'); wrap.className = 'hx-pic'; wrap.appendChild(im); host.appendChild(wrap);
      };
      const renderTable = (tbl, host) => {
        const cols = num(tbl.getAttribute('colCnt'), 1); const trs = kids(tbl, 'tr');
        const cells = []; trs.forEach(tr => kids(tr, 'tc').forEach(tc => { const a = kid(tc, 'cellAddr'), s = kid(tc, 'cellSpan'), z = kid(tc, 'cellSz');
          cells.push({ tc, r: num(a.getAttribute('rowAddr')), c: num(a.getAttribute('colAddr')), rs: num(s.getAttribute('rowSpan'), 1), cs: num(s.getAttribute('colSpan'), 1), w: num(z.getAttribute('width')), h: num(z.getAttribute('height')) }); }));
        const W = new Array(cols).fill(null);
        for (let pass = 0; pass < 6; pass++) cells.forEach(c => { const rng = W.slice(c.c, c.c + c.cs); const unk = rng.map((v, i) => v == null ? i : -1).filter(i => i >= 0); if (unk.length === 1) { const known = rng.reduce((a, v) => a + (v || 0), 0); W[c.c + unk[0]] = Math.max(0, c.w - known); } });
        const tot = num(kid(tbl, 'sz') && kid(tbl, 'sz').getAttribute('width'), 40000); const knownSum = W.reduce((a, v) => a + (v || 0), 0); const nUnk = W.filter(v => v == null).length;
        W.forEach((v, i) => { if (v == null) W[i] = nUnk ? Math.max(0, (tot - knownSum) / nUnk) : 0; });
        const t = document.createElement('table'); t.className = 'hx-tbl'; t.style.width = (W.reduce((a, b) => a + b, 0) / HU) + 'px';
        const pos = kid(tbl, 'pos'); if (pos && pos.getAttribute('horzAlign') === 'CENTER') { t.style.marginLeft = 'auto'; t.style.marginRight = 'auto'; }
        const cg = document.createElement('colgroup'); W.forEach(w => { const c = document.createElement('col'); c.style.width = (w / HU) + 'px'; cg.appendChild(c); }); t.appendChild(cg);
        const inM = kid(tbl, 'inMargin');
        const rowOf = new Map(), tdOf = new Map();
        trs.forEach(tr => {
          const row = document.createElement('tr'); rowOf.set(tr, row);
          kids(tr, 'tc').forEach(tc => {
            const c = cells.find(x => x.tc === tc); const td = document.createElement('td'); tdOf.set(tc, td);
            if (c.cs > 1) td.colSpan = c.cs; if (c.rs > 1) td.rowSpan = c.rs;
            const bf = H.borderFill[tc.getAttribute('borderFillIDRef')] || {};
            td.style.borderLeft = borderCss(bf.left); td.style.borderRight = borderCss(bf.right); td.style.borderTop = borderCss(bf.top); td.style.borderBottom = borderCss(bf.bottom);
            if (bf.fill) td.style.background = bf.fill;
            const cm = tc.getAttribute('hasMargin') === '1' ? kid(tc, 'cellMargin') : inM;
            if (cm) td.style.padding = `${num(cm.getAttribute('top')) / HU}px ${num(cm.getAttribute('right')) / HU}px ${num(cm.getAttribute('bottom')) / HU}px ${num(cm.getAttribute('left')) / HU}px`;
            if (c.rs === 1) td.style.height = (c.h / HU) + 'px';
            const sub = kid(tc, 'subList'); const va = sub && sub.getAttribute('vertAlign');
            td.style.verticalAlign = va === 'TOP' ? 'top' : va === 'BOTTOM' ? 'bottom' : 'middle';
            kids(sub, 'p').forEach(p => renderParagraph(p, td));
            // 칸의 빈 곳을 눌러도 그 칸 글자 자리에 커서가 가게
            td.addEventListener('click', e => { if (e.target !== td && !(e.target.classList && e.target.classList.contains('hx-p'))) return; const ed = td.querySelector('.hx-edit'); if (!ed) return; ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); });
            row.appendChild(td);
          });
          t.appendChild(row);
        });
        const wrap = document.createElement('div'); wrap.className = 'hx-tblwrap'; wrap.appendChild(t);
        // 줄 늘리기 단추: 늘릴 묶음의 마지막 줄 오른쪽 끝에 (인쇄·저장에는 안 들어감)
        const specs = opts.growSpecs ? opts.growSpecs(tbl, self) : [];
        specs.forEach(sp => {
          const st = self.growState(tbl, sp); const g = st.groups.length ? st.groups[st.groups.length - 1] : st.tmpl;
          // 묶음 안에서 가장 오른쪽 칸 옆에 단추
          let best = null, bx = -1; g.forEach(tr => kids(tr, 'tc').forEach(tc => { const x = num(kid(tc, 'cellAddr').getAttribute('colAddr')) + num(kid(tc, 'cellSpan').getAttribute('colSpan'), 1); if (x > bx) { bx = x; best = tc; } }));
          const td = best && tdOf.get(best); if (!td) return; td.style.position = 'relative'; td.style.overflow = 'visible';
          const bar = document.createElement('span'); bar.className = 'hx-growbar noprint'; bar.contentEditable = 'false';
          const add = document.createElement('button'); add.type = 'button'; add.className = 'hx-add'; add.textContent = '＋'; add.title = '이 아래에 같은 모양 줄 추가';
          add.onclick = e => { e.stopPropagation(); self.addRow(tbl, sp); opts.onStructure && opts.onStructure(); }; bar.appendChild(add);
          if (st.groups.length) { const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'hx-del'; rm.textContent = '－'; rm.title = '추가한 줄 지우기'; rm.onclick = e => { e.stopPropagation(); self.removeGroup(st); opts.onStructure && opts.onStructure(); }; bar.appendChild(rm); }
          td.appendChild(bar);
        });
        host.appendChild(wrap);
      };
      kids(this.doc.documentElement, 'p').forEach(p => renderParagraph(p, paper));
      return paper;
    }
  }

  let headerCache = null;
  // headerBytes: 서식마다 똑같은 header.xml 을 따로 받아 둔 zip (용량을 줄이려고 서식 자료에서는 비워 둠)
  let sharedHeader = null;
  async function openForm(bytes, cfg, headerBytes) {
    const files = await unzip(bytes);
    const hd = files.find(f => f.name === 'Contents/header.xml');
    if (hd && !hd.data.length) {
      if (!headerBytes) throw new Error('서식 머리 자료가 없습니다');
      if (!sharedHeader || sharedHeader.src !== headerBytes) sharedHeader = { src: headerBytes, data: (await unzip(headerBytes)).find(f => f.name === 'Contents/header.xml').data };
      hd.data = sharedHeader.data;
    }
    const hx = new TextDecoder().decode(hd.data);
    if (!headerCache || headerCache.len !== hx.length) headerCache = { len: hx.length, h: parseHeader(hx) };
    return new FormDoc(files, headerCache.h, cfg);
  }
  global.HwpxFill = { openForm, unzip, zip, b64ToBytes, distribute, applyRules };
})(window);
