// Builds card-news slides on top of the unpacked template package.
// usage: node gen.js <unpackedTemplateDir> <buildDir>
const fs = require('fs'), path = require('path');
const [SRC, OUT] = process.argv.slice(2);
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

const E = 9525; // EMU per px (1080px canvas)
const Y = 'FFF673', K = '000000', W = 'FFFFFF';
const G = 'GangwonEduPower', H = 'SF_HailSnow', P = 'Pretendard Regular', PB = 'Pretendard Bold', O = '210 OmniGothic 050';
const BRAND = '상하이 3박 4일 ㅣ 2026.12.20–23';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

class Slide {
  constructor() { this.id = 2; this.body = ''; this.rels = []; }
  nid() { return this.id++; }
  rel(target) { this.rels.push(target); return 'rId' + (this.rels.length + 1); }
  xfrm(x, y, w, h, rot) {
    return `<a:xfrm${rot ? ` rot="${Math.round(rot * 60000)}"` : ''}><a:off x="${Math.round(x * E)}" y="${Math.round(y * E)}"/><a:ext cx="${Math.round(w * E)}" cy="${Math.round(h * E)}"/></a:xfrm>`;
  }
  shape(x, y, w, h, o = {}) {
    const id = this.nid();
    const fill = o.fill ? `<a:solidFill><a:srgbClr val="${o.fill}"/></a:solidFill>` : '<a:noFill/>';
    const ln = o.line ? `<a:ln w="${Math.round((o.lw || 3) * E)}"><a:solidFill><a:srgbClr val="${o.line}"/></a:solidFill>${o.dash ? `<a:prstDash val="${o.dash}"/>` : ''}<a:miter lim="800000"/></a:ln>` : '<a:ln><a:noFill/></a:ln>';
    this.body += `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${this.xfrm(x, y, w, h, o.rot)}<a:prstGeom prst="${o.geom || 'rect'}"><a:avLst/></a:prstGeom>${fill}${ln}</p:spPr></p:sp>`;
  }
  line(x1, y, x2, o = {}) {
    const id = this.nid();
    this.body += `<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id}" name="Line ${id}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr>${this.xfrm(x1, y, x2 - x1, 0)}<a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="${Math.round((o.lw || 3) * E)}" cap="rnd"><a:solidFill><a:srgbClr val="${o.c || K}"/></a:solidFill><a:prstDash val="${o.dash || 'sysDot'}"/></a:ln></p:spPr></p:cxnSp>`;
  }
  // paras: [{a:'ctr'|'l'|'r', ls:pct, sb:px, runs:[{t,f,sz,c,hl}]}] ; shorthand string allowed with defaults d
  text(x, y, w, h, paras, o = {}) {
    const id = this.nid();
    const d = o.d || {};
    if (!Array.isArray(paras)) paras = [paras];
    const ps = paras.map(p => {
      if (typeof p === 'string') p = { runs: [{ t: p }] };
      if (p.t !== undefined) p = { ...p, runs: [{ t: p.t, f: p.f, sz: p.sz, c: p.c, hl: p.hl }] };
      const a = p.a || d.a || 'l', ls = p.ls || d.ls || 110;
      const runs = p.runs.map(r => {
        const f = r.f || d.f || P, sz = r.sz || d.sz || 20, c = r.c || d.c || K;
        const b = f === PB ? '1' : '0';
        return `<a:r><a:rPr lang="ko-KR" altLang="en-US" sz="${Math.round(sz * 100)}" b="${b}" i="0" spc="0"><a:solidFill><a:srgbClr val="${c}"/></a:solidFill>${r.hl ? `<a:highlight><a:srgbClr val="${r.hl}"/></a:highlight>` : ''}<a:latin typeface="${f}"/><a:ea typeface="${f}"/><a:cs typeface="${f}"/></a:rPr><a:t>${esc(r.t)}</a:t></a:r>`;
      }).join('');
      return `<a:p><a:pPr algn="${a}"><a:lnSpc><a:spcPct val="${ls * 1000}"/></a:lnSpc>${p.sb ? `<a:spcBef><a:spcPts val="${Math.round(p.sb * 75)}"/></a:spcBef>` : ''}</a:pPr>${runs}</a:p>`;
    }).join('');
    this.body += `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="TextBox ${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${this.xfrm(x, y, w, h, o.rot)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${o.anchor || 't'}"><a:noAutofit/></a:bodyPr><a:lstStyle/>${ps}</p:txBody></p:sp>`;
  }
  pic(x, y, w, h, png, svg, rot) {
    const id = this.nid();
    const r1 = this.rel('../media/' + png);
    const ext = svg ? `<a:extLst><a:ext uri="{96DAC541-7B7A-43D3-8B79-37D633B846F1}"><asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" r:embed="${this.rel('../media/' + svg)}"/></a:ext></a:extLst>` : '';
    this.body += `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="Picture ${id}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${r1}">${ext}</a:blip><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${this.xfrm(x, y, w, h, rot)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
  }
  // ---- design components taken from the template ----
  frame(x, y, w, h) { // white box, black outline, four corner handles
    this.shape(x, y, w, h, { fill: W, line: K, lw: 3 });
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]])
      this.shape(cx - 9, cy - 9, 18, 18, { fill: W, line: K, lw: 2.5 });
  }
  band(y) { this.shape(-10, y, 1100, 1090 - y, { fill: K }); }
  brand() { this.text(820, 232, 440, 36, { t: BRAND, f: O, sz: 17.5 }, { rot: 90 }); }
  swirl(x, y, w, h, rot) { this.pic(x, y, w, h, 'image1.png', 'image2.svg', rot); }
  check(x, y, s = 44) { this.pic(x, y, s, s, 'image100.png', 'image101.svg'); }
  arrow(x, y, s = 60) { this.pic(x, y, s, s, 'image158.png'); }
  header(l1, l2, sub) {
    this.text(40, 74, 960, 100, { t: l1, f: G, sz: 50, a: 'ctr' });
    let est = 0; for (const ch of l2) est += /[가-힣]/.test(ch) ? 60 : ch === ' ' ? 25 : /[0-9]/.test(ch) ? 32 : /[A-Z]/.test(ch) ? 41 : /[a-z]/.test(ch) ? 32 : 20;
    est += 50 - 24; // two padding spaces, inset so the bar stays inside the highlight
    this.shape(520 - est / 2, 180, est, 62, { fill: K });
    this.text(40, 168, 960, 100, { t: ' ' + l2 + ' ', f: G, sz: 50, c: Y, hl: K, a: 'ctr' });
    if (sub) this.text(60, 284, 960, 40, { t: sub, f: O, sz: 18.5, a: 'ctr' });
  }
  caption(y, lines, h = 150) {
    this.text(60, y, 960, h, lines.map(t => ({ t, f: H, sz: 26, c: W, a: 'ctr', ls: 122 })), { anchor: 'ctr' });
  }
  xml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${Y}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${this.body}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
  }
  relsXml() {
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>${this.rels.map((t, i) => `<Relationship Id="rId${i + 2}" Type="${R}/image" Target="${t}"/>`).join('')}</Relationships>`;
  }
}

const slides = [];
const add = fn => { const s = new Slide(); fn(s); slides.push(s); };

// ---------- card builders ----------
function listCard(l1, l2, sub, boxTitle, items, cap) {
  add(s => {
    const rowH = 64, top = 340, bh = 128 + items.length * rowH + 26;
    s.band(Math.min(top + bh - 150, 720));
    s.header(l1, l2, sub);
    s.frame(90, top, 900, bh);
    s.text(110, top + 34, 860, 70, { t: boxTitle, f: G, sz: 37, a: 'ctr' });
    items.forEach((t, i) => {
      const y = top + 128 + i * rowH;
      s.check(138, y);
      s.text(204, y, 760, 48, { t, f: H, sz: 24.5 }, { anchor: 'ctr' });
    });
    s.caption(top + bh + 18, cap, 1080 - (top + bh) - 36);
    s.brand();
  });
}
function dayCard(l1, l2, sub, rows, cap) {
  add(s => {
    const rowH = 100, top = 338, bh = 30 + rows.length * rowH + 14;
    s.band(top + bh - 130);
    s.header(l1, l2, sub);
    s.frame(70, top, 940, bh);
    rows.forEach(([time, title, desc], i) => {
      const y = top + 30 + i * rowH;
      s.text(100, y + 2, 150, 50, { t: time, f: G, sz: 30 });
      s.text(256, y, 730, 44, { t: title, f: PB, sz: 24 });
      s.text(256, y + 44, 730, 36, { t: desc, f: P, sz: 17.5, c: '333333' });
      if (i < rows.length - 1) s.line(100, y + rowH - 12, 980, { lw: 2, c: '999999' });
    });
    s.caption(top + bh + 14, cap, 1080 - (top + bh) - 28);
    s.brand();
  });
}
function stepCard(l1, l2, sub, steps, cap, arrows = true) {
  add(s => {
    const top = 400, bw = 284, bh = 370, xs = [56, 398, 740];
    s.band(850);
    s.header(l1, l2, sub);
    steps.forEach(([big, small, lines], i) => {
      const x = xs[i];
      s.frame(x, top, bw, bh);
      s.text(x + 10, top + 28, bw - 20, 70, { t: big, f: G, sz: 40, a: 'ctr' });
      s.text(x + 10, top + 100, bw - 20, 34, { t: small, f: O, sz: 17.5, a: 'ctr' });
      s.line(x + 26, top + 152, x + bw - 26);
      s.text(x + 14, top + 172, bw - 28, 180, lines.map(t => ({ t, f: H, sz: 23.5, a: 'ctr', ls: 128 })));
    });
    if (arrows) { s.arrow(341, top + 150, 58); s.arrow(683, top + 150, 58); }
    s.caption(868, cap, 190);
    s.brand();
  });
}

// 1. cover
add(s => {
  s.swirl(688, 23, 548, 428, 32.33);
  s.shape(476, 469, 753, 753, { fill: K, geom: 'ellipse' });
  s.shape(69, 100, 500, 118, { fill: K, rot: -6.12 });
  s.text(69, 100, 500, 118, { t: '귀찮은 넷의 느긋한', f: G, sz: 41, c: W, a: 'ctr' }, { rot: -6.12, anchor: 'ctr' });
  const big = (x, y, w, t) => { s.frame(x, y, w, 157); s.text(x, y + 8, w, 149, { t, f: G, sz: 88, a: 'ctr' }, { anchor: 'ctr' }); };
  big(60, 250, 440, '상하이');
  big(60, 422, 530, '3박 4일');
  big(60, 594, 440, '가이드');
  s.text(60, 800, 420, 170, ['출발 전 체크리스트', '날짜별 여행 계획', '밤에는 숙소 캔맥주'].map(t => ({ t, f: G, sz: 29, ls: 135 })));
  s.text(610, 690, 440, 60, { t: '2026', f: G, sz: 34, c: W, a: 'ctr' });
  s.text(600, 745, 460, 110, { t: '12.20–23', f: G, sz: 66, c: Y, a: 'ctr' });
  s.text(610, 862, 440, 50, { t: '인천 – 푸동 · 남자 넷', f: H, sz: 25, c: W, a: 'ctr' });
  s.text(60, 1006, 420, 36, { t: '대학 동기 4인 ㅣ 중국 첫 방문', f: O, sz: 17.8 });
});

// 2. fixed bookings
stepCard('이미 예약 끝', '항공 · 숙소', '시간은 모두 현지 시각 ㅣ 중국은 한국보다 1시간 느림', [
  ['가는 편', '12.20 (일)', ['인천 09:05', '푸동 10:05', '06:30 공항 집합']],
  ['숙소 3박', '번드 이완 호텔', ['난징동루역 앞', '체크인', '14:00–20:00']],
  ['오는 편', '12.23 (수)', ['푸동 13:10', '인천 16:00', '숙소 09:00 출발']],
], ['숙소는 민박형이라 주숙등기·짐 보관을', '예약 앱 메시지로 미리 물어보세요!'], false);

// 3. now ~ D-7
listCard('출발 일주일 전까지', '미리 끝낼 것', '비자 불필요 ㅣ 한국 여권 30일 무비자 (2026.12.31까지 시행 안내)', '한국에서 안 하면 현지에서 막혀요', [
  '여권 유효기간 6개월 이상 남았는지 확인',
  '알리페이 가입 + 카드 등록 (최소 2명)',
  '나머지는 카카오페이 해외결제 확인',
  'SNS 되는 eSIM 구매 또는 로밍 결정',
  '숙소에 주숙등기 · 짐 보관 문의',
  '여행자보험 가입 + 비상용 위안화 환전',
], ['중국은 현금·해외카드가 잘 안 통해요.', '네 명 모두 QR 결제 가능 상태로!']);

// 4. network: two groups
add(s => {
  s.band(800);
  s.header('유심이냐 로밍이냐', 'SNS 접속 정리', '중국 현지망 · 와이파이에서는 카톡 · 인스타 · 유튜브 · 구글이 막힙니다');
  const col = (x, title, tag, lines) => {
    s.frame(x, 360, 440, 420);
    s.text(x + 10, 384, 420, 64, { t: title, f: G, sz: 38, a: 'ctr' });
    s.text(x + 10, 452, 420, 34, { t: tag, f: O, sz: 17.5, a: 'ctr' });
    s.line(x + 30, 502, x + 410);
    s.text(x + 24, 522, 392, 250, lines.map(t => ({ t, f: H, sz: 23, a: 'ctr', ls: 130 })));
  };
  col(80, 'eSIM · 유심 조', '전원 eSIM 지원 → eSIM 추천', ['"VPN 불필요" 상품만 구매', '전날 설치, 착륙 후 켜기', '한국 회선은 끄지 말고', '데이터 로밍만 OFF', '(인증 문자 받아야 함)']);
  col(560, '로밍 조', '통신사 앱에서 가입', ['중국 포함 요금제 선택', '12.20 오전 시작으로 신청', '한국 번호 그대로라', '인증 문자가 제일 편함', 'SNS 전부 접속 가능']);
  s.caption(820, ['숙소 와이파이에 붙는 순간 SNS가 다시 막혀요.', '카톡이 조용하면 와이파이부터 끄기!'], 240);
  s.brand();
});

// 5. apps grid
add(s => {
  s.band(880);
  s.header('폰이 곧 지갑', '필수 앱 6개', '가입 · 인증 · 카드 등록은 반드시 한국에서');
  const apps = [
    ['알리페이', '결제 · 지하철 QR · 디디 호출', '디디 담당 2명은 필수'],
    ['위챗', '알리페이 안 되는 가게 백업', '식당 QR 주문 · 단체방'],
    ['고덕지도', '길찾기 · 지하철 환승', '구글맵은 위치가 어긋나요'],
    ['디디', '택시 호출, 말이 필요 없음', '알리페이 안에서 6인승 선택'],
    ['파파고', '메뉴판 사진 번역', '중국어 오프라인팩 받기'],
    ['트립닷컴', '숙소 메시지 · 예약 확인', '전망대 티켓 구매'],
  ];
  apps.forEach(([n, d1, d2], i) => {
    const x = i % 2 ? 560 : 80, y = 350 + Math.floor(i / 2) * 174;
    s.frame(x, y, 440, 148);
    s.text(x + 26, y + 14, 400, 52, { t: n, f: G, sz: 33 });
    s.text(x + 26, y + 72, 400, 64, [d1, d2].map(t => ({ t, f: P, sz: 18, ls: 118 })));
  });
  s.caption(894, ['가게 결제는 카카오페이로도 대체로 OK.', '디디 부를 2명은 알리페이 필수!'], 170);
  s.brand();
});

// 6. packing
listCard('현지에서 구하기 힘든', '챙겨갈 물건', '12월 상하이 평균 4~11℃ ㅣ 습해서 체감은 더 춥습니다', '캐리어에 꼭 넣으세요', [
  '상비약 (지사제 · 소화제 · 감기약 · 숙취해소제)',
  '보조배터리 (기내 휴대, 용량 표기 선명한 것)',
  '멀티탭 1개 (네 명이 한 방에서 충전)',
  '휴대용 티슈 · 물티슈 (화장실에 휴지 없음)',
  '방풍 외투 · 핫팩 · 목도리 (와이탄 강바람)',
  '한국 컵라면 · 김 (첫날 밤 안주)',
], ['숙소가 3층 계단일 수 있어요.', '짐은 기내용 캐리어로 가볍게!']);

// 7. D-3 ~ D-day
stepCard('출발 사흘 전부터', '카운트다운', '12.17 – 12.20', [
  ['D-3', '12.17 (목)~', ['온라인 입국신고서', '공식 채널에서 무료', 'QR 캡처 저장']],
  ['D-1', '12.19 (토)', ['eSIM 설치 · 로밍', '항공 온라인 체크인', '숙소 주소 캡처']],
  ['D-Day', '12.20 (일)', ['06:30 공항 집합', '보조배터리는 기내로', '09:05 출발']],
], ['입국신고서는 국가이민관리국(NIA) 공식 사이트만!', '돈 받는 대행 사이트는 사칭입니다.']);

// 8. arrival
listCard('푸동공항 도착하면', '이 순서대로', '10:05 착륙 → 숙소까지 약 2시간 30분', '도착 당일 미션 6', [
  '통신 켜기 → 카톡 되는지 확인',
  '입국심사: 지문 + 여권 + 입국신고 QR',
  '편의점에서 QR 결제 테스트 (전원)',
  '디디 6인승 호출 (약 200~300위안 · 1시간)',
  '체크인 때 여권 4개 모두 제시',
  '"주숙등기 됐나요?" 한마디 확인',
], ['외국인은 도착 24시간 안에 숙박 신고가 필요해요.', '호텔은 체크인 때 자동, 민박형은 꼭 확인!']);

// 9-12. days
dayCard('DAY 1 · 12.20 일', '도착하고 와이탄', '걷기 약 3km ㅣ 지하철 0회', [
  ['11:30', '디디로 숙소 이동', '6인승 한 대로. 짐 먼저 맡기기'],
  ['12:40', '점심: 샤오롱바오 · 성젠', '난징동루 근처, 첫 끼는 실패 없는 만두'],
  ['14:00', '체크인하고 낮잠', '새벽 출발이라 한두 시간 쉬어 갑니다'],
  ['16:30', '난징동루 → 와이탄 야경', '걸어서 10분. 일몰 17시 전후, 노을과 야경을 한 번에'],
  ['18:30', '저녁: 훠궈 → 편의점', '캔맥주 사서 숙소 복귀, 첫날은 일찍 마감'],
], ['첫날 목표는 딱 하나, 와이탄 야경!']);

dayCard('DAY 2 · 12.21 월', '조계지와 신천지', '걷기 약 5km ㅣ 지하철 10호선 ㅣ 예원은 월요일 휴무', [
  ['10:30', '느지막이 출발', '10호선 환승 없이 15분, 귀찮으면 디디 20분'],
  ['11:00', '우캉루 · 안푸루 산책', '우캉맨션 인증샷 → 가로수길 → 카페에서 멍때리기'],
  ['13:00', '점심: 상하이 가정식', '홍샤오러우(간장 삼겹 조림) · 파기름 비빔면'],
  ['15:00', '신천지 · 임시정부 유적지', '임시정부는 30분이면 충분. 여권 지참'],
  ['18:30', '저녁: 꼬치에 맥주', '복귀는 10호선 3정거장 또는 디디 12분'],
], ['많이 안 걸어요. 카페에서 쉬는 날!']);

dayCard('DAY 3 · 12.22 화', '예원과 푸동 전망대', '걷기 약 5km ㅣ 지하철 2 · 10호선 각 1정거장', [
  ['10:30', '예원 · 예원상가', '명나라 정원 1시간 + 전통 상가 구경'],
  ['12:00', '점심: 난샹만두', '줄이 길면 상가 2층 식당가로'],
  ['13:30', '숙소에서 휴식', '걸어서 15분. 쉬었다가 저녁에 다시 출발'],
  ['16:15', '상하이타워 전망대', '118층에서 노을과 야경. 약 180위안, 여권 지참'],
  ['18:30', '저녁: 루자쭈이 쇼핑몰', '기념품 장보고 숙소 파티. 짐 많으면 디디로 복귀'],
], ['안개가 짙으면 전망대는 건너뛰고', '강변 산책로에서 야경 보기!']);

dayCard('DAY 4 · 12.23 수', '늦잠 금지 귀국', '관광 없음 ㅣ 09:00 출발 엄수', [
  ['08:00', '기상 · 짐 확인', '여권 · 충전기 · 멀티탭 · 냉장고 안'],
  ['08:30', '아침: 편의점 또는 젠빙', '젠빙은 중국식 크레페, 숙소 주변에 있으면 도전'],
  ['09:00', '디디로 푸동공항', '출근 시간 정체 감안 60~70분'],
  ['10:10', '공항 도착 · 체크인', '출발 3시간 전. 보조배터리는 기내 가방에'],
  ['13:10', '푸동 출발 → 16:00 인천', '정산은 단톡방에서'],
], ['전날 밤에 디디 예약 호출 걸어두기!']);

// 13. metro vs taxi
dayCard('지하철이냐 택시냐', '구간별 정리', '4명 한 대 기준 추정치 ㅣ 시내 택시는 대부분 20~40위안', [
  ['강추', '공항 ↔ 숙소 (Day 1 · 4)', '20~30분 절약 · 캐리어 들고 환승 없음 · 편도 팀 +200위안 안팎'],
  ['추천', '숙소 → 우캉루 (Day 2)', '약 10분 절약 · 걷기 800m와 계단 절약 · 팀 +20위안'],
  ['추천', '우캉루 → 신천지 (Day 2)', '약 10분 절약 · 식후 걷기 생략 · 팀 +10위안'],
  ['추천', '밤에 숙소 복귀 (Day 2 · 3)', '5~10분 절약 · 술 마신 뒤 계단 없음 · 팀 +10~15위안'],
  ['비추', '예원 · 루자쭈이 가는 길 (Day 3)', '걸어서 15분, 지하철 1정거장이 더 빠름 (터널 정체)'],
], ['시내를 전부 택시로 바꿔도 1인 15위안 추가.', '귀찮으면 그냥 디디 부르세요!']);

// 14. outskirts
stepCard('외곽은 꼭 가야 할까', '안 가도 충분', '관광 가능한 시간은 이틀 반 ㅣ 느긋하게 가려면 도심만으로 OK', [
  ['주자자오', '가고 싶다면 여기', ['운하 · 돌다리 마을', '지하철 1시간 20분', 'Day 2 낮과 교체']],
  ['디즈니', '비추천', ['하루를 통째로 사용', '12월 야외 줄서기', '팬이 있을 때만']],
  ['쑤저우', '다음 기회에', ['고속철 30분이지만', '역 이동 · 실명 발권', '첫 중국엔 번거로움']],
], ['숙소가 난징동루역 앞이라', '주요 명소가 전부 지하철 1~4정거장!'], false);

// 14. ending
add(s => {
  s.band(820);
  s.header('이것만 외우고 가자', '생존 중국어');
  s.shape(600, 330, 620, 620, { fill: K, geom: 'ellipse' });
  const ph = (y, label, zh, w) => {
    s.text(76, y, 500, 40, { t: label, f: O, sz: 21 });
    s.frame(76, y + 46, w, 84);
    s.text(76, y + 50, w, 80, { t: zh, f: G, sz: 36, a: 'ctr' }, { anchor: 'ctr' });
  };
  ph(326, '고수 빼주세요', '부야오 샹차이', 400);
  ph(486, '차가운 맥주 주세요', '빙더 피지우', 360);
  ph(646, '계산할게요', '마이단', 240);
  s.text(660, 430, 380, 50, { t: '비상 연락', f: G, sz: 32, c: W, a: 'ctr' });
  s.text(660, 492, 380, 80, { t: '경찰 110', f: G, sz: 50, c: Y, a: 'ctr' });
  s.text(660, 572, 380, 80, { t: '구급 120', f: G, sz: 50, c: Y, a: 'ctr' });
  s.text(660, 668, 380, 80, ['영사콜센터 24시간', '+82-2-3210-0404'].map(t => ({ t, f: P, sz: 19, c: W, a: 'ctr', ls: 125 })));
  s.text(76, 868, 560, 50, { t: '단톡방에 공유하고 저장해두세요!', f: H, sz: 26, c: W });
  s.text(76, 926, 560, 40, { t: BRAND, f: P, sz: 21, c: Y });
  s.shape(690, 868, 314, 124, { fill: Y });
  s.text(690, 868, 314, 124, ['밤에는 숙소에서', '캔맥주 한 잔'].map(t => ({ t, f: O, sz: 22, a: 'ctr', ls: 125 })), { anchor: 'ctr' });
});

// ---------- write package ----------
const sdir = path.join(OUT, 'ppt/slides');
fs.rmSync(sdir, { recursive: true, force: true });
fs.mkdirSync(path.join(sdir, '_rels'), { recursive: true });
const used = new Set();
slides.forEach((s, i) => {
  fs.writeFileSync(path.join(sdir, `slide${i + 1}.xml`), s.xml());
  fs.writeFileSync(path.join(sdir, `_rels/slide${i + 1}.xml.rels`), s.relsXml());
  s.rels.forEach(t => used.add(path.basename(t)));
});
for (const f of fs.readdirSync(path.join(OUT, 'ppt/media'))) if (!used.has(f)) fs.rmSync(path.join(OUT, 'ppt/media', f));

let ct = fs.readFileSync(path.join(OUT, '[Content_Types].xml'), 'utf8');
ct = ct.replace(/<Override PartName="\/ppt\/slides\/slide\d+\.xml"[^>]*\/>/g, '');
ct = ct.replace('</Types>', slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('') + '</Types>');
fs.writeFileSync(path.join(OUT, '[Content_Types].xml'), ct);

const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
let pr = fs.readFileSync(path.join(OUT, 'ppt/_rels/presentation.xml.rels'), 'utf8');
pr = pr.replace(/<Relationship Id="rId\d+" Type="[^"]*\/slide" Target="[^"]*"\/>/g, '');
pr = pr.replace('</Relationships>', slides.map((_, i) => `<Relationship Id="rId${100 + i}" Type="${R}/slide" Target="slides/slide${i + 1}.xml"/>`).join('') + '</Relationships>');
fs.writeFileSync(path.join(OUT, 'ppt/_rels/presentation.xml.rels'), pr);

let p = fs.readFileSync(path.join(OUT, 'ppt/presentation.xml'), 'utf8');
p = p.replace(/<p:sldIdLst>.*?<\/p:sldIdLst>/s, '<p:sldIdLst>' + slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${100 + i}"/>`).join('') + '</p:sldIdLst>');
fs.writeFileSync(path.join(OUT, 'ppt/presentation.xml'), p);

fs.writeFileSync(path.join(OUT, 'docProps/app.xml'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><TotalTime>0</TotalTime><Application>Microsoft Office PowerPoint</Application><Slides>${slides.length}</Slides></Properties>`);
console.log('slides:', slides.length, 'media kept:', [...used].join(', '));
