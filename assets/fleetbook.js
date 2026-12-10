/*!
 * fleetbook.js — 공무용 차량 운행일지 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·rowVerdict·fmtDate 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거
 *  · 「공무용 차량 관리 규정」(대통령령 제34626호, 2024. 7. 2. 시행) 제10조 — 차량은 정당한 사유 없이
 *    개인적 용도로 사용하지 못하고, 공무용 차량임을 표시한다. 제11조 — 차량의 정수 및 운영 현황을
 *    매년 1월 31일까지 통보하고 홈페이지 등에 공개한다.
 *  · 기관 예규의 차량운행일지 서식(행정안전부 「공무용 차량 관리·운영 매뉴얼」 2024. 11.) —
 *    일자, 소속, 차량번호, 관리운전원, 사용자 소속·성명, 용무, 목적지, 경유지, 운행시간(부터~까지),
 *    운행거리, 운행거리 누계, 유류 수령량, 확인(결재)을 적는다. 유류는 실제로 수령한 날에만 적는다.
 *  · 위 서식과 예규는 기관마다 서식 번호와 마감일이 다르다. 이 도구는 마감일 기본값을 다음 달 5일로
 *    두고, 기관이 다른 날을 두면 그 값이 우선이다.
 *
 * 이 도구는 대장에 적힌 값만 셉니다. 차량의 운행이 적법했다거나 사적 사용이었다고 판정하지 않고,
 * 누구의 책임을 묻지도 않으며, 감사·징계를 대신하지 않습니다. 낮은 점수는 “이 대장으로는 운행과
 * 거리·유류·마감이 맞는지 확인할 수 없다”는 뜻입니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);
export const CLOSE_DAY = 5; /* 기관 예규 기본값 — 다음 달 5일 마감 */
export const SPEED_MAX = 110; /* 평균속도 상한(km/h) — 장거리 고속도로를 넘는 값 */
export const SPEED_MIN_ECON = 2; /* 유류 1L당 최소 주행(km/L) */
export const SPEED_MAX_ECON = 25; /* 유류 1L당 최대 주행(km/L) */

export const AXES = [
  { key: "roster", ko: "차량·일자", en: "Vehicle & day", max: 12 },
  { key: "approval", ko: "배차·확인", en: "Dispatch & approval", max: 12 },
  { key: "clock", ko: "운행시간", en: "Running time", max: 14 },
  { key: "distance", ko: "거리·누계", en: "Distance & odometer", max: 16 },
  { key: "fuel", ko: "유류", en: "Fuel", max: 10 },
  { key: "purpose", ko: "용무·공용성", en: "Purpose", max: 14 },
  { key: "close", ko: "월 마감", en: "Month close", max: 12 },
  { key: "repair", ko: "정비·사고", en: "Repair & incident", max: 10 },
];

const COLS = {
  date: ["일자", "날짜", "운행일", "운행일자", "date", "trip date", "tripdate"],
  car: ["차량번호", "차량", "차번", "차량 번호", "car", "vehicle", "plate", "plate no"],
  kind: ["구분", "요일", "평일휴일", "운행구분", "day", "day kind", "day type", "weekday or holiday"],
  tripno: ["배차번호", "운행번호", "배차", "운행번호", "trip no", "tripno", "dispatch no", "run no"],
  driver: ["운전자", "운전원", "관리운전원", "운전", "driver", "chauffeur"],
  dept: ["사용부서", "소속", "부서", "사용부서명", "dept", "unit", "department"],
  user: ["사용자", "성명", "사용자성명", "신청자", "user", "requester", "passenger"],
  purpose: ["용무", "목적", "사업명", "용건", "purpose", "business", "reason", "errand"],
  dest: ["목적지", "행선지", "도착지", "dest", "destination", "to"],
  via: ["경유지", "경유", "via", "waypoint"],
  depart: ["출발", "출발시각", "출발일시", "출발시간", "depart", "departure", "start", "from"],
  arrive: ["도착", "도착시각", "도착일시", "도착시간", "arrive", "arrival", "end", "to time"],
  km: ["운행거리", "주행거리", "거리", "km", "distance", "driven", "distancekm", "distance km", "kmdriven"],
  odo0: ["전일누계", "출발계기판", "시작계기판", "계기판출발", "odo start", "odometer start", "odo before", "odostart", "odometerstart"],
  odo1: ["금일누계", "도착계기판", "종료계기판", "계기판도착", "odo end", "odometer end", "odo after", "odoend", "odometerend"],
  fuel: ["유류", "주유량", "급유량", "유류수령", "유류수령량", "fuel", "liters", "fuell", "fuel l"],
  fuelcost: ["유류비", "주유비", "급유비", "연료비", "fuel cost", "fuelcost"],
  approve: ["확인", "결재", "승인", "배차승인", "approve", "approval", "approved", "sign"],
  close: ["마감일", "월마감", "마감", "마감일자", "close", "closed", "closing date", "month close", "monthclose", "closingdate"],
  accident: ["사고", "사고여부", "사고유무", "accident", "incident"],
  repair: ["정비일", "정비", "수리일", "수리", "repair", "repaired", "repair date", "repairdate"],
  repaircost: ["정비비", "수리비", "정비비용", "repair cost", "repaircost"],
  note: ["비고", "메모", "note", "remark", "memo"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable|nil)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.date === undefined && map.car === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const d = s.match(/(\d{4})\D{1,3}(\d{1,2})\D{1,3}(\d{1,2})/);
  if (!d) return null;
  const y = Number(d[1]);
  const mo = Number(d[2]);
  const day = Number(d[3]);
  if (mo < 1 || mo > 12 || day < 1 || day > 31) return null;
  const ms = Date.UTC(y, mo - 1, day);
  const chk = new Date(ms);
  if (chk.getUTCMonth() + 1 !== mo || chk.getUTCDate() !== day) return null;
  return ms;
}

/* 시각 — 09:10 · 9:10 · 09시 10분 · 0910 */
export function parseTime(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/(\d{1,2})\s*[:：]\s*(\d{2})/);
  if (!m) m = s.match(/(\d{1,2})\s*시\s*(\d{1,2})\s*분?/);
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

export function parseNum(raw) {
  const s = norm(raw).replace(/[,\s]/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

const ymd = (ms) => {
  const d = new Date(ms);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
};

export function monthEnd(y, m) {
  return Date.UTC(y, m, 0);
}

export function daysBetween(a, b) {
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const { y, m, d } = ymd(ms);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function fmtHour(v) {
  if (v === null || v === undefined) return "—";
  const s = Math.round(v * 10) / 10;
  return Number.isInteger(s) ? `${s}h` : `${s.toFixed(1)}h`;
}

/* 다음 달 마감 기한 — 운행일이 속한 달의 다음 달 5일 (기관 예규 기본값). */
export function closeDeadline(dayMs) {
  const { y, m } = ymd(dayMs);
  const t = new Date(Date.UTC(y, m, 1));
  return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), CLOSE_DAY);
}

/* 평일·토요일·공휴일 — 공휴일은 달력 정보가 없어 대장 표기를 따르고, 표기가 없으면 요일로 정한다. */
export function dayKindOf(raw, dayMs) {
  const s = low(raw);
  if (/(공휴일|휴일|holiday|public holiday|red day)/.test(s) && !/^(평일|weekday)/.test(s)) return "holiday";
  if (/(토요일|토|saturday|sat)/.test(s) && !/(평일|weekday)/.test(s)) return "sat";
  if (/(평일|주중|weekday|week day|mon|tue|wed|thu|fri)/.test(s)) return "weekday";
  if (dayMs === null) return null;
  const wd = new Date(dayMs).getUTCDay();
  if (wd === 6) return "sat";
  if (wd === 0) return "holiday";
  return "weekday";
}

const PRIVATE = /(개인|사적|가사|친인척|가족|병문안|사욕|private|personal|family|own use)/i;

export function isAccident(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return false;
  return /(유|있|발생|y|yes|true|1|o|사고)/.test(s) && !/(무|없|미발생|n|no|none|0|x)/.test(s);
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const date = parseDate(row.dateRaw);
  const km = parseNum(row.kmRaw);
  const odo0 = parseNum(row.odo0Raw);
  const odo1 = parseNum(row.odo1Raw);
  const fuel = parseNum(row.fuelRaw);
  const fuelCost = parseNum(row.fuelcostRaw);
  const repairCost = parseNum(row.repaircostRaw);

  const departMin = parseTime(row.departRaw);
  const arriveMin = parseTime(row.arriveRaw);
  const departFull = parseDate(row.departRaw);
  const arriveFull = parseDate(row.arriveRaw);
  const dayStart = departFull !== null ? departFull : date;
  const dayEnd = arriveFull !== null ? arriveFull : date;

  let startMs = dayStart !== null && departMin !== null ? dayStart + departMin * 60000 : null;
  let endMs = dayEnd !== null && arriveMin !== null ? dayEnd + arriveMin * 60000 : null;
  let overnight = false;
  if (startMs !== null && endMs !== null && endMs <= startMs) {
    /* 자정을 넘긴 운행 — 다음 날로 이어 보았을 때 12시간 안이면 다음 날 도착으로 본다. */
    const nextDay = endMs + 86400000;
    if (nextDay - startMs <= 12 * 3600000) { endMs = nextDay; overnight = true; }
  }
  const mins = startMs !== null && endMs !== null && endMs > startMs ? Math.round((endMs - startMs) / 60000) : null;
  const hours = mins === null ? null : round1(mins / 60);
  const speed = km !== null && km > 0 && mins !== null && mins > 0 ? round1((km / mins) * 60) : null;

  const kmCalc = odo0 !== null && odo1 !== null ? round1(odo1 - odo0) : null;
  const kmDiff = km !== null && kmCalc !== null ? round1(Math.abs(km - kmCalc)) : null;
  const economy = km !== null && km > 0 && fuel !== null && fuel > 0 ? round1(km / fuel) : null;

  const kind = dayKindOf(row.kindRaw, date);
  const close = parseDate(row.closeRaw);
  const closeDue = date === null ? null : closeDeadline(date);
  const repair = parseDate(row.repairRaw);

  const moved = (km !== null && km > 0) || (kmCalc !== null && kmCalc > 0);

  return {
    date, km, odo0, odo1, fuel, fuelCost, repairCost, repair,
    startMs, endMs, mins, hours, speed, overnight,
    kmCalc, kmDiff, economy, kind, close, closeDue,
    hasDate: date !== null,
    hasCar: hasText(row.carRaw),
    hasTripno: hasText(row.tripnoRaw),
    hasDriver: hasText(row.driverRaw),
    hasDept: hasText(row.deptRaw),
    hasUser: hasText(row.userRaw),
    hasPurpose: hasText(row.purposeRaw),
    hasDest: hasText(row.destRaw),
    hasDepart: departMin !== null,
    hasArrive: arriveMin !== null,
    hasKm: km !== null,
    hasOdo0: odo0 !== null,
    hasOdo1: odo1 !== null,
    hasFuel: fuel !== null && fuel > 0,
    hasFuelCost: fuelCost !== null && fuelCost > 0,
    hasApprove: hasText(row.approveRaw),
    hasClose: close !== null,
    accident: isAccident(row.accidentRaw),
    hasRepair: repair !== null,
    moved,
    privateUse: PRIVATE.test(row.purposeRaw) || PRIVATE.test(row.noteRaw),
    closeLate: close !== null && closeDue !== null && close > closeDue,
    closeBefore: close !== null && date !== null && close < date,
    clockOrder: mins === null && startMs !== null && endMs !== null,
    clockZero: mins !== null && mins === 0,
    durationLong: hours !== null && hours > 12,
    speedHigh: speed !== null && speed > SPEED_MAX,
    odoBack: odo0 !== null && odo1 !== null && odo1 < odo0,
    economyHigh: economy !== null && economy > SPEED_MAX_ECON,
    economyLow: economy !== null && economy < SPEED_MIN_ECON,
    repairBeforeTrip: repair !== null && date !== null && repair < date,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const keys = new Map();
  for (const r of rows) {
    const k = `${low(r.carRaw)}|${String(parseDate(r.dateRaw) || "")}|${parseTime(r.departRaw)}`;
    if (hasText(r.carRaw)) keys.set(k, (keys.get(k) || 0) + 1);
  }

  /* 차량별 시간순 정렬 — 누계 연속성 확인용 */
  const byCar = new Map();
  for (const r of rows) {
    const c = low(r.carRaw);
    if (!c) continue;
    if (!byCar.has(c)) byCar.set(c, []);
    byCar.get(c).push(r);
  }
  const prevOdo = new Map(); /* row.i → 같은 차량 직전 행의 금일누계 */
  for (const list of byCar.values()) {
    list.sort((a, b) => {
      const da = parseDate(a.dateRaw) || 0;
      const db = parseDate(b.dateRaw) || 0;
      if (da !== db) return da - db;
      return (parseTime(a.departRaw) ?? 0) - (parseTime(b.departRaw) ?? 0);
    });
    for (let i = 1; i < list.length; i++) {
      const near = parseNum(list[i - 1].odo1Raw);
      if (near !== null) prevOdo.set(list[i].i, near);
    }
  }

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    /* 대표값은 가장 센 행의 것을 그대로 쓴다 — 숫자만 크게 잡으면 문장 안에서 값이 어긋난다. */
    const worst = data.v !== undefined && (f.data.v === undefined || data.v >= f.data.v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = worst ? v : (f.data[k] === undefined ? v : Math.max(v, f.data[k]));
      else if (f.data[k] === undefined || worst) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  /* 차량별 월 합계 — 유류는 수령한 날에만 적히므로 연비는 차량 단위로 본다. */
  const carTotals = new Map();
  for (const r of rows) {
    const k = low(r.carRaw) || "—";
    const o = carTotals.get(k) || { km: 0, fuel: 0 };
    const c = classifyRow(r);
    if (c.km !== null && c.km > 0) o.km += c.km;
    if (c.hasFuel) o.fuel += c.fuel;
    carTotals.set(k, o);
  }
  const carEcon = (k) => {
    const o = carTotals.get(k);
    if (!o || !o.fuel) return null;
    return round1(o.km / o.fuel);
  };

  const overlapRows = new Set();
  for (const list of byCar.values()) {
    for (let i = 0; i < list.length; i++) {
      const a = classifyRow(list[i]);
      if (a.startMs === null || a.endMs === null) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = classifyRow(list[j]);
        if (b.startMs === null || b.endMs === null) continue;
        if (a.startMs < b.endMs && b.startMs < a.endMs) {
          overlapRows.add(list[i].i); overlapRows.add(list[j].i);
        }
      }
    }
  }

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.carRaw || `#${r.i}` };
    const label = r.userRaw || r.driverRaw || r.carRaw || `#${r.i}`;

    /* 1 — 차량·일자 */
    if (!c.hasCar) { flag("roster", r.i); add("car_missing", "high", r.i, { sample: `#${r.i}` }); }
    if (!c.hasDate) { flag("roster", r.i); add("date_missing", "high", r.i, who); }
    if (!c.hasDriver) { flag("roster", r.i); add("driver_missing", "high", r.i, who); }
    if (!c.hasUser) { flag("roster", r.i); add("user_missing", "med", r.i, who); }
    const dkey = `${low(r.carRaw)}|${String(parseDate(r.dateRaw) || "")}|${parseTime(r.departRaw)}`;
    if (hasText(r.carRaw) && (keys.get(dkey) || 0) > 1) { flag("roster", r.i); add("dup_row", "med", r.i, { sample: r.carRaw }); }
    if (overlapRows.has(r.i)) { flag("roster", r.i); add("overlap", "high", r.i, { sample: r.carRaw }); }

    /* 2 — 배차·확인 */
    if (!c.hasApprove) { flag("approval", r.i); add("approve_missing", "med", r.i, { sample: label }); }
    if (!c.hasTripno) { flag("approval", r.i); add("tripno_missing", "low", r.i, { sample: label }); }

    /* 3 — 운행시간 */
    if (c.moved) {
      if (!c.hasDepart || !c.hasArrive) { flag("clock", r.i); add("clock_missing", "high", r.i, who); }
      if (c.clockOrder) { flag("clock", r.i); add("clock_order", "high", r.i, { sample: label }); }
      if (c.clockZero) { flag("clock", r.i); add("clock_zero", "med", r.i, { sample: label }); }
      if (c.speedHigh) { flag("clock", r.i); add("speed_high", "med", r.i, { sample: label, v: c.speed }); }
      if (c.durationLong) { flag("clock", r.i); add("duration_long", "high", r.i, { sample: label, v: c.hours }); }
    }

    /* 4 — 거리·누계 */
    if (!c.hasKm) { flag("distance", r.i); add("km_missing", "high", r.i, who); }
    if (!c.hasOdo0 || !c.hasOdo1) { flag("distance", r.i); add("odo_missing", "med", r.i, { sample: label }); }
    if (c.odoBack) { flag("distance", r.i); add("odo_back", "high", r.i, { sample: label }); }
    if (c.kmDiff !== null && c.kmDiff > 1) {
      flag("distance", r.i);
      add("km_mismatch", "high", r.i, { sample: label, v: c.kmDiff, km: c.km, calc: c.kmCalc });
    }
    const near = prevOdo.get(r.i);
    if (near !== undefined && c.hasOdo0 && Math.abs(near - c.odo0) > 1) {
      flag("distance", r.i);
      add("odo_break", "med", r.i, { sample: label, v: round1(Math.abs(near - c.odo0)) });
    }

    /* 5 — 유류 */
    if (c.hasFuel && !c.hasFuelCost) { flag("fuel", r.i); add("fuel_no_cost", "low", r.i, { sample: label }); }
    if (c.hasFuelCost && !c.hasFuel) { flag("fuel", r.i); add("cost_no_fuel", "low", r.i, { sample: label }); }
    const econ = carEcon(low(r.carRaw) || "—");
    if (c.hasFuel && econ !== null && econ > SPEED_MAX_ECON) {
      flag("fuel", r.i); add("economy_high", "med", r.i, { sample: label, v: econ, car: r.carRaw });
    }
    if (c.hasFuel && econ !== null && econ < SPEED_MIN_ECON) {
      flag("fuel", r.i); add("economy_low", "med", r.i, { sample: label, v: econ, car: r.carRaw });
    }

    /* 6 — 용무·공용성 */
    if (!c.hasPurpose) { flag("purpose", r.i); add("purpose_missing", "high", r.i, { sample: label }); }
    if (!c.hasDest) { flag("purpose", r.i); add("dest_missing", "med", r.i, { sample: label }); }
    if (c.privateUse) { flag("purpose", r.i); add("private_use", "high", r.i, { sample: label }); }
    if ((c.kind === "sat" || c.kind === "holiday") && (!c.hasPurpose || !c.hasDest)) {
      flag("purpose", r.i); add("holiday_no_reason", "high", r.i, { sample: `${label} · ${fmtDate(c.date)}` });
    }

    /* 7 — 월 마감 */
    if (!c.hasClose) { flag("close", r.i); add("close_missing", "med", r.i, { sample: label }); }
    if (c.closeLate) { flag("close", r.i); add("close_late", "med", r.i, { sample: label, due: fmtDate(c.closeDue), v: daysBetween(c.closeDue, c.close) }); }
    if (c.closeBefore) { flag("close", r.i); add("close_early", "high", r.i, { sample: label }); }

    /* 8 — 정비·사고 */
    if (c.accident && !c.hasRepair) { flag("repair", r.i); add("accident_no_repair", "high", r.i, { sample: label }); }
    if (c.repairCost !== null && !c.hasRepair) { flag("repair", r.i); add("repair_no_date", "med", r.i, { sample: label }); }
    if (c.repairBeforeTrip) { flag("repair", r.i); add("repair_before_trip", "high", r.i, { sample: label }); }
  }

  const applies = (axis, c) => {
    if (axis === "clock") return c.moved;
    return true;
  };

  const axes = {};
  const applicable = {};
  for (const a of AXES) {
    const pool = rows.filter((r) => applies(a.key, classifyRow(r)));
    applicable[a.key] = pool.length;
    const hit = [...flags[a.key]].filter((i) => pool.some((r) => r.i === i)).length;
    axes[a.key] = pool.length === 0 ? a.max : round1(a.max * (1 - Math.min(1, hit / pool.length)));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasCar) lost += 5;
    if (!c.hasDate) lost += 5;
    if (!c.hasDriver) lost += 4;
    if (!c.hasUser) lost += 2;
    if (overlapRows.has(r.i)) lost += 4;
    if (!c.hasApprove) lost += 3;
    if (!c.hasTripno) lost += 1;
    if (c.moved) {
      if (!c.hasDepart || !c.hasArrive) lost += 7;
      if (c.clockOrder) lost += 5;
      if (c.clockZero) lost += 3;
      if (c.speedHigh) lost += 3;
      if (c.durationLong) lost += 3;
    }
    if (!c.hasKm) lost += 6;
    if (!c.hasOdo0 || !c.hasOdo1) lost += 3;
    if (c.odoBack) lost += 5;
    if (c.kmDiff !== null && c.kmDiff > 1) lost += 6;
    if (c.hasFuel && !c.hasFuelCost) lost += 2;
    if (c.economyHigh) lost += 4;
    if (c.economyLow) lost += 4;
    if (!c.hasPurpose) lost += 6;
    if (!c.hasDest) lost += 3;
    if (c.privateUse) lost += 8;
    if (!c.hasClose) lost += 3;
    if (c.closeLate) lost += 3;
    if (c.closeBefore) lost += 4;
    if (c.accident && !c.hasRepair) lost += 5;
    if (c.repairCost !== null && !c.hasRepair) lost += 2;
    rowScore.push({
      i: r.i,
      title: r.carRaw || `#${r.i}`,
      sub: r.userRaw || r.driverRaw || "",
      date: c.date,
      km: c.km,
      speed: c.speed,
      state: c.closeLate ? "late" : !c.hasClose ? "open" : c.kmDiff !== null && c.kmDiff > 1 ? "gap" : c.moved ? "ontime" : "open",
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const cn = (fn) => rows.filter((r) => fn(classifyRow(r))).length;
  const perCar = new Map();
  for (const r of rows) {
    const k = r.carRaw || "—";
    const o = perCar.get(k) || { car: k, rows: 0, km: 0, fuel: 0, cost: 0 };
    const c = classifyRow(r);
    o.rows++;
    o.km += c.km && c.km > 0 ? c.km : 0;
    o.fuel += c.hasFuel ? c.fuel : 0;
    o.cost += c.fuelCost && c.fuelCost > 0 ? c.fuelCost : 0;
    perCar.set(k, o);
  }
  const cars = [...perCar.values()].sort((a, b) => b.km - a.km);

  const stats = {
    rows: rows.length,
    cars: cars.length,
    carList: cars,
    km: round1(cars.reduce((s, c) => s + c.km, 0)),
    fuel: round1(cars.reduce((s, c) => s + c.fuel, 0)),
    cost: Math.round(cars.reduce((s, c) => s + c.cost, 0)),
    mismatch: cn((c) => c.kmDiff !== null && c.kmDiff > 1),
    odoBack: cn((c) => c.odoBack),
    clockMissing: cn((c) => c.moved && (!c.hasDepart || !c.hasArrive)),
    clockIssue: cn((c) => c.moved && (!c.hasDepart || !c.hasArrive || c.clockOrder)),
    closeMissing: cn((c) => !c.hasClose),
    closeLate: cn((c) => c.closeLate),
    privateUse: cn((c) => c.privateUse),
    weekend: cn((c) => c.kind === "sat" || c.kind === "holiday"),
    accident: cn((c) => c.accident),
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    avgSpeed: (() => {
      const vals = [];
      for (const r of rows) { const c = classifyRow(r); if (c.speed !== null) vals.push(c.speed); }
      return vals.length ? round1(vals.reduce((s, v) => s + v, 0) / vals.length) : 0;
    })(),
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, stats.mismatch > 0 || stats.odoBack > 0),
    axes, applicable, findings, rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (c.closeBefore || c.odoBack) return "order";
  if (c.kmDiff !== null && c.kmDiff > 1) return "distance";
  if (c.privateUse) return "purpose";
  if (c.moved && (!c.hasDepart || !c.hasArrive || c.clockOrder)) return "clock";
  if (!c.hasCar || !c.hasDate || !c.hasDriver) return "roster";
  if (!c.hasKm || !c.hasOdo0 || !c.hasOdo1) return "nodistance";
  if (!c.hasPurpose || !c.hasDest) return "purpose";
  if (c.accident && !c.hasRepair) return "repair";
  if (!c.hasClose) return "open";
  if (c.closeLate) return "late";
  if (!c.hasApprove) return "approval";
  return c.moved ? "ontime" : "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Date", "Vehicle", "Trip no", "Driver", "Unit", "User", "Purpose", "Destination", "Via", "Depart", "Arrive", "Hours", "Speed (km/h)", "Distance (km)", "Odo start", "Odo end", "Computed km", "Difference (km)", "Fuel (L)", "km/L", "Fuel cost", "Approval", "Month close", "Close due", "Incident", "Repair date", "Repair cost", "Note", "Verdict", "Row score"]
    : ["행", "일자", "차량번호", "배차번호", "운전자", "사용부서", "사용자", "용무", "목적지", "경유지", "출발", "도착", "운행시간", "평균속도(km/h)", "운행거리(km)", "전일누계", "금일누계", "계산거리", "차이(km)", "유류(L)", "연비(km/L)", "유류비", "확인", "마감일", "마감 기한", "사고", "정비일", "정비비", "비고", "판정", "행 점수"];
  const vmap = en
    ? { order: "date order", distance: "distance", purpose: "purpose", clock: "running time", roster: "vehicle & day", nodistance: "no odometer", repair: "repair", open: "not closed", late: "closed late", approval: "approval", ontime: "clear", clear: "clear" }
    : { order: "날짜 역전", distance: "거리 불일치", purpose: "용무 미비", clock: "시간 이상", roster: "차량·일자 불명", nodistance: "누계 없음", repair: "정비 미기록", open: "마감 없음", late: "마감 지연", approval: "확인 없음", ontime: "정상", clear: "정상" };
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [head.map(esc).join(",")];
  for (const row of r.rows) {
    const c = classifyRow(row);
    const vals = en
      ? [row.i, row.dateRaw, row.carRaw, row.tripnoRaw, row.driverRaw, row.deptRaw, row.userRaw, row.purposeRaw, row.destRaw, row.viaRaw, row.departRaw, row.arriveRaw, c.hours ?? "", c.speed ?? "", row.kmRaw, row.odo0Raw, row.odo1Raw, c.kmCalc ?? "", c.kmDiff ?? "", row.fuelRaw, c.economy ?? "", row.fuelcostRaw, row.approveRaw, row.closeRaw, fmtDate(c.closeDue), row.accidentRaw, row.repairRaw, row.repaircostRaw, row.noteRaw, vmap[rowVerdict(row)] || "", (r.rowScore.find((x) => x.i === row.i) || {}).score ?? ""]
      : [row.i, row.dateRaw, row.carRaw, row.tripnoRaw, row.driverRaw, row.deptRaw, row.userRaw, row.purposeRaw, row.destRaw, row.viaRaw, row.departRaw, row.arriveRaw, c.hours ?? "", c.speed ?? "", row.kmRaw, row.odo0Raw, row.odo1Raw, c.kmCalc ?? "", c.kmDiff ?? "", row.fuelRaw, c.economy ?? "", row.fuelcostRaw, row.approveRaw, row.closeRaw, fmtDate(c.closeDue), row.accidentRaw, row.repairRaw, row.repaircostRaw, row.noteRaw, vmap[rowVerdict(row)] || "", (r.rowScore.find((x) => x.i === row.i) || {}).score ?? ""];
    lines.push(vals.map(esc).join(","));
  }
  return lines.join("\n");
}
