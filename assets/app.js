/*!
 * app.js — Fleetbook 화면. 셈은 fleetbook.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, rowVerdict, fmtDate, classifyRow } from "./fleetbook.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rr = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const kmf = (v) => (v === null || v === undefined ? "—" : `${NF.format(Math.round(v * 10) / 10)} km`);

const VERDICT = {
  ko: {
    order: "날짜 역전", distance: "거리 불일치", purpose: "용무 미비", clock: "시간 이상",
    roster: "차량·일자 불명", nodistance: "누계 없음", repair: "정비 미기록", open: "마감 없음",
    late: "마감 지연", approval: "확인 없음", ontime: "정상", clear: "정상",
  },
  en: {
    order: "Date order", distance: "Distance gap", purpose: "Purpose", clock: "Running time",
    roster: "Vehicle & day", nodistance: "No odometer", repair: "No repair entry", open: "Not closed",
    late: "Closed late", approval: "No approval", ontime: "Clear", clear: "Clear",
  },
};

const T = {
  ko: {
    ready: (s) => `운행 ${NF.format(s.rows)}행 · 차량 ${NF.format(s.cars)}대 · 거리 불일치 ${NF.format(s.mismatch)} · 마감 없음 ${NF.format(s.closeMissing)} · 기준일 ${s.ruleDate}`,
    empty: "운행일지를 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 일자(또는 차량번호) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    band: { ready: "마감 보고에 쓸 수 있습니다", partial: "확인할 행이 남아 있습니다", poor: "거리와 마감을 다시 봐야 합니다", blocked: "계기판과 어긋난 행이 있습니다" },
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 원본 운행일지와 실제 운행의 대조입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    countCell: (n) => (n ? NF.format(n) : "—"),
    mapNote: (rows) => `${NF.format(rows)}행 · 90점 선을 넘은 행`,
    distNote: (mismatch, total) => `불일치 ${NF.format(mismatch)} / ${NF.format(total)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identHint: (n) => (n ? "값 위에 마우스를 두면 계기판 계산값이 보입니다." : "이 유형에 걸린 행이 없습니다."),
    identEmpty: "이 유형에 걸린 행이 없습니다.",
    fixEmpty: "모든 신호가 만점입니다. 원본 대장과 실제 운행을 대조하세요.",
    fixLost: (lost) => `−${lost.toFixed(1)}점`,
    fixNote: (n) => `확인 목록 ${NF.format(n)}건`,
    next: {
      roster: "차량번호·일자·운전자가 빈 행부터 채웁니다. 같은 차량 같은 시각의 두 행은 배차 기록으로 확인합니다.",
      approval: "확인(결재) 칸이 빈 행은 배차 승인 기록과 대조하고, 배차번호를 붙입니다.",
      clock: "출발·도착 시각이 뒤집힌 행은 전일·익일 운행인지 확인하고, 시속 110km를 넘는 값은 차량 단말 기록으로 다시 봅니다.",
      distance: "계기판 전일누계·금일누계를 다시 옮겨 적고, 두 값의 차이를 운행거리로 고칩니다. 앞 행의 금일누계와 이어지는지도 확인합니다.",
      fuel: "유류 수령량과 유류비를 주유한 날에만 적고, 차량 총 주행거리와 총 유류로 연비를 다시 계산합니다.",
      purpose: "용무와 목적지를 채우고, 사적 사용을 가리키는 표기가 있으면 배차 승인과 함께 확인합니다.",
      close: "그 달 마감일을 적고, 다음 달 5일을 넘겼으면 늦은 사유를 남깁니다.",
      repair: "사고가 ‘유’인 행은 정비대장 접수일과 비용을 붙이고, 정비일이 운행일보다 앞선 행은 날짜를 확인합니다.",
    },
    report: (r) => [
      `운행일지 ${NF.format(r.stats.rows)}행(차량 ${NF.format(r.stats.cars)}대, 운행거리 합 ${kmf(r.stats.km)})을 여덟 신호에 견주어 ${d1(r.score)}점(${r.grade})으로 보았습니다. 기준일은 ${r.ruleDate}이고, 마감 기한은 운행일이 속한 달의 다음 달 5일로 두었습니다.`,
      `거리 불일치 ${NF.format(r.stats.mismatch)}행, 운행시간이 비었거나 뒤집힌 행 ${NF.format(r.stats.clockMissing)}행, 사적 사용 표기 ${NF.format(r.stats.privateUse)}행입니다.`,
      `마감일이 빈 행은 ${NF.format(r.stats.closeMissing)}행, 다음 달 5일을 넘긴 행은 ${NF.format(r.stats.closeLate)}행입니다.`,
      r.stats.worst ? `가장 낮은 행은 ${r.stats.worst.title} ${fmtDate(r.stats.worst.date)}의 ${d1(r.stats.worst.score)}점이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.` : "행별 점수를 계산할 수 없습니다.",
      "이 판정은 운행의 적법성이나 사적 사용을 확인하지 않으며, 원본 운행일지·정비대장·유류수불대장과 대조하기 전의 자체 점검입니다.",
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 선택해 복사해 주세요.",
    savedTxt: "TXT로 저장했습니다.",
    savedJson: "JSON으로 저장했습니다.",
    savedMd: "Markdown으로 저장했습니다.",
    savedCsv: "CSV로 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 기간만 잘라 넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다. CSV·TSV 텍스트로 저장해 다시 시도해 주세요.",
    code: {
      car_missing: { title: (d) => `차량번호가 없는 행 ${NF.format(d.n)}건`, text: () => "차량번호가 없으면 어느 차의 운행인지 셀 수 없습니다. 등록번호를 적으세요." },
      date_missing: { title: (d) => `일자를 읽지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 일자가 없으면 마감 기한과 요일을 정할 수 없습니다. 2026-11-04 형식으로 적으세요.` },
      driver_missing: { title: (d) => `운전자가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 운행일지는 차를 운전한 사람이 적습니다. 운전자를 남기세요.` },
      user_missing: { title: (d) => `사용자(성명)가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 배차를 받은 사람이 없으면 공용 사용인지 확인할 수 없습니다.` },
      dup_row: { title: (d) => `같은 차량·일자·출발시각이 겹치는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 한 운행을 두 번 적었는지 확인하세요.` },
      overlap: { title: (d) => `같은 차량의 두 운행이 시간상 겹치는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 한 차가 같은 시간에 두 곳에 갈 수 없습니다. 배차 기록과 시각을 확인하세요.` },
      approve_missing: { title: (d) => `확인(결재)이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 배차 승인과 확인이 남지 않으면 공용 사용의 근거가 약해집니다.` },
      tripno_missing: { title: (d) => `배차번호가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 배차번호로 신청과 운행을 이어 두면 나중에 대조가 쉽습니다.` },
      clock_missing: { title: (d) => `출발·도착 시각이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 운행거리가 있는데 시각이 없으면 그 시간에 갈 수 있는 거리인지 확인할 수 없습니다.` },
      clock_order: { title: (d) => `도착 시각이 출발보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 자정을 넘긴 운행이면 날짜를 함께 적고, 아니면 시각이 뒤바뀌었는지 확인하세요.` },
      clock_zero: { title: (d) => `출발과 도착이 같은 시각인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 거리가 있는데 걸린 시간이 0이면 시각을 다시 보세요.` },
      speed_high: { title: (d) => `평균속도가 시속 110km를 넘는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 계산된 평균 ${NF.format(d.v)}km/h입니다. 거리나 시각 가운데 어느 쪽이 오기인지 확인하세요.` },
      duration_long: { title: (d) => `한 건의 운행이 12시간을 넘는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)}시간입니다. 전일·익일 운행이면 날짜를 나눠 적으세요.` },
      km_missing: { title: (d) => `운행거리가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 계기판 누계는 있는데 운행거리가 없습니다. 두 누계의 차이를 적으세요.` },
      odo_missing: { title: (d) => `전일누계·금일누계가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 계기판이 없으면 운행거리를 검산할 수 없습니다.` },
      km_mismatch: { title: (d) => `운행거리와 계기판 차이가 다른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적은 값 ${NF.format(d.km)}km, 계기판 차이 ${NF.format(d.calc)}km로 ${NF.format(d.v)}km 벌어집니다.` },
      odo_back: { title: (d) => `금일누계가 전일누계보다 작은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 계기판은 뒤로 가지 않습니다. 두 값을 바꿔 적었는지 확인하세요.` },
      odo_break: { title: (d) => `앞 행의 금일누계와 이어지지 않는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 앞 운행의 금일누계와 ${NF.format(d.v)}km 벌어집니다. 빠진 운행이 있는지 확인하세요.` },
      fuel_no_cost: { title: (d) => `유류는 있는데 유류비가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 주유한 날이면 금액을, 아니면 유류 칸을 비우세요.` },
      cost_no_fuel: { title: (d) => `유류비는 있는데 유류량이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 금액과 리터를 함께 적으면 연비를 셀 수 있습니다.` },
      economy_high: { title: (d) => `차량 연비가 1L당 25km를 넘는 차 ${NF.format(d.n)}대`, text: (d) => `“${d.car || d.sample || "—"}” — 총 주행거리와 총 유류로 본 연비가 ${NF.format(d.v)}km/L입니다. 주유량이나 거리 가운데 하나를 다시 보세요.` },
      economy_low: { title: (d) => `차량 연비가 1L당 2km에 못 미치는 차 ${NF.format(d.n)}대`, text: (d) => `“${d.car || d.sample || "—"}” — 연비가 ${NF.format(d.v)}km/L입니다. 유류를 적지 않은 운행이 있는지 확인하세요.` },
      purpose_missing: { title: (d) => `용무가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 용무가 없으면 공용 사용인지 확인할 수 없습니다.` },
      dest_missing: { title: (d) => `목적지가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 어디로 갔는지 없으면 운행거리의 근거가 약해집니다.` },
      private_use: { title: (d) => `사적 사용을 가리키는 표기가 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 용무나 비고에 개인·사적·가사 같은 말이 있습니다. 배차 승인과 사유를 확인하세요.` },
      holiday_no_reason: { title: (d) => `토요일·공휴일 운행인데 용무나 목적지가 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 휴일 운행은 사유가 더 분명해야 합니다.` },
      close_missing: { title: (d) => `마감일이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 그 달 대장을 마감한 날이 없습니다. 다음 달 5일 안에 마감하세요.` },
      close_late: { title: (d) => `마감일이 다음 달 5일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기한 ${d.due}보다 ${NF.format(d.v)}일 늦습니다. 기관이 다른 마감일을 두면 그 날짜로 다시 보세요.` },
      close_early: { title: (d) => `마감일이 운행일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 운행하기 전에 마감할 수는 없습니다. 날짜가 뒤바뀌었는지 확인하세요.` },
      accident_no_repair: { title: (d) => `사고가 있는데 정비일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 사고 뒤 수리나 점검을 했다면 정비대장의 접수일과 비용을 붙이세요.` },
      repair_no_date: { title: (d) => `정비비는 있는데 정비일이 빈 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 금액만 있으면 언제 정비했는지 알 수 없습니다.` },
      repair_before_trip: { title: (d) => `정비일이 운행일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이 운행 전에 정비한 것이면 정비일을 확인해 주세요.` },
    },
  },
  en: {
    ready: (s) => `${NF.format(s.rows)} trips · ${NF.format(s.cars)} vehicles · ${NF.format(s.mismatch)} distance gaps · ${NF.format(s.closeMissing)} not closed · reference ${s.ruleDate}`,
    empty: "Waiting for a run log.",
    noDoc: "No log to judge.",
    badHeader: "No date (or vehicle) column in the header. Put the column names on the first line.",
    emptyTable: "The log has no readable rows.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals at full marks`,
    band: { ready: "Ready for the closing report", partial: "Rows still to check", poor: "Distance and close need another look", blocked: "Rows disagree with the odometer" },
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing flagged. What remains is the comparison with the original run log and the actual trips.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    countCell: (n) => (n ? NF.format(n) : "—"),
    mapNote: (rows) => `${NF.format(rows)} rows · past the 90 line`,
    distNote: (mismatch, total) => `${NF.format(mismatch)} of ${NF.format(total)} rows disagree`,
    identNote: (n) => `${rr(n)}`,
    identHint: (n) => (n ? "Hover a value to see what the odometer computes." : "No row carries this issue."),
    identEmpty: "No row carries this issue.",
    fixEmpty: "Every signal is at full marks. Compare the original log with the trips.",
    fixLost: (lost) => `−${lost.toFixed(1)} pts`,
    fixNote: (n) => `${NF.format(n)} checks listed`,
    next: {
      roster: "Fill vehicle number, date and driver first. Two rows for one vehicle at the same time need the dispatch record.",
      approval: "Rows with an empty approval go back to the dispatch authorisation, and get a trip number.",
      clock: "Where arrival precedes departure, check for a trip over midnight; a 150 km hour goes back to the vehicle terminal record.",
      distance: "Copy the odometer start and end again and set the distance to their difference. Check it joins the previous row's end reading.",
      fuel: "Record litres and cost only on the day of refuelling, and recompute economy from the vehicle's total distance and total fuel.",
      purpose: "Fill purpose and destination; where a personal-use word appears, check it against the dispatch approval.",
      close: "Write the month's closing date, and add the reason where it passed the 5th of the following month.",
      repair: "A row with an incident needs the repair book's intake date and cost; where the repair date precedes the trip, check the dates.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} run-log rows (${NF.format(r.stats.cars)} vehicles, ${kmf(r.stats.km)} in total) were set against eight signals and scored ${d1(r.score)} (${r.grade}). The reference date is ${r.ruleDate}, and the closing deadline is the 5th of the month after the trip.`,
      `${NF.format(r.stats.mismatch)} rows disagree on distance, ${NF.format(r.stats.clockMissing)} rows lack or reverse their running time, and ${NF.format(r.stats.privateUse)} rows carry a personal-use word.`,
      `${NF.format(r.stats.closeMissing)} rows have no closing date and ${NF.format(r.stats.closeLate)} closed past the 5th of the following month.`,
      r.stats.worst ? `The lowest row is ${r.stats.worst.title} on ${fmtDate(r.stats.worst.date)} at ${d1(r.stats.worst.score)}, and the row average is ${d1(r.stats.avgRow)}.` : "Row scores could not be computed.",
      "This check does not establish that any trip was lawful or personal, and is a self-check before comparing with the original run log, repair book and fuel ledger.",
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedTxt: "Saved as TXT.",
    savedJson: "Saved as JSON.",
    savedMd: "Saved as Markdown.",
    savedCsv: "Saved as CSV.",
    fileBig: "The file is over 2 MB. Put in only the period you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file. Save it as CSV or TSV text and try again.",
    code: {
      car_missing: { title: (d) => `${NF.format(d.n)} rows with no vehicle number`, text: () => "Without a vehicle number the trip cannot be counted against a car. Write the registration." },
      date_missing: { title: (d) => `${NF.format(d.n)} rows with an unreadable date`, text: (d) => `“${d.sample || "—"}” — without a date neither the closing deadline nor the weekday can be set. Use 2026-11-04.` },
      driver_missing: { title: (d) => `${NF.format(d.n)} rows with no driver`, text: (d) => `“${d.sample || "—"}” — the person who drove writes the log. Record the driver.` },
      user_missing: { title: (d) => `${NF.format(d.n)} rows with no user`, text: (d) => `“${d.sample || "—"}” — without the person who was dispatched there is no sign of official use.` },
      dup_row: { title: (d) => `${NF.format(d.n)} rows repeat a vehicle, date and departure`, text: (d) => `“${d.sample || "—"}” — check whether one trip was entered twice.` },
      overlap: { title: (d) => `${NF.format(d.n)} rows overlap another trip of the same vehicle`, text: (d) => `“${d.sample || "—"}” — one car cannot be in two places at once. Check the dispatch record and the times.` },
      approve_missing: { title: (d) => `${NF.format(d.n)} rows with no approval`, text: (d) => `“${d.sample || "—"}” — without the dispatch approval there is little to show the use was official.` },
      tripno_missing: { title: (d) => `${NF.format(d.n)} rows with no trip number`, text: (d) => `“${d.sample || "—"}” — a trip number ties the request to the trip when the record is checked later.` },
      clock_missing: { title: (d) => `${NF.format(d.n)} rows with no departure or arrival time`, text: (d) => `“${d.sample || "—"}” — with a distance but no times, the distance cannot be checked against the hours.` },
      clock_order: { title: (d) => `${NF.format(d.n)} rows arrive before they depart`, text: (d) => `“${d.sample || "—"}” — where the trip crossed midnight, write the date too; otherwise check whether the times were swapped.` },
      clock_zero: { title: (d) => `${NF.format(d.n)} rows depart and arrive at the same time`, text: (d) => `“${d.sample || "—"}” — a distance with no elapsed time means the times need another look.` },
      speed_high: { title: (d) => `${NF.format(d.n)} rows average above 110 km/h`, text: (d) => `“${d.sample || "—"}” — the computed average is ${NF.format(d.v)} km/h. Check whether the distance or the times are misread.` },
      duration_long: { title: (d) => `${NF.format(d.n)} rows run longer than 12 hours`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)} hours. Split the dates when the trip crosses into the next day.` },
      km_missing: { title: (d) => `${NF.format(d.n)} rows with no distance`, text: (d) => `“${d.sample || "—"}” — the odometer readings are there but the distance is blank. Write their difference.` },
      odo_missing: { title: (d) => `${NF.format(d.n)} rows with no odometer reading`, text: (d) => `“${d.sample || "—"}” — without the odometer the distance cannot be checked.` },
      km_mismatch: { title: (d) => `${NF.format(d.n)} rows disagree with the odometer`, text: (d) => `“${d.sample || "—"}” — written ${NF.format(d.km)} km, odometer difference ${NF.format(d.calc)} km, ${NF.format(d.v)} km apart.` },
      odo_back: { title: (d) => `${NF.format(d.n)} rows end below their start reading`, text: (d) => `“${d.sample || "—"}” — an odometer does not run backwards. Check whether the two readings were swapped.` },
      odo_break: { title: (d) => `${NF.format(d.n)} rows do not join the previous closing reading`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)} km away from the previous trip's closing reading. Check for a missing trip.` },
      fuel_no_cost: { title: (d) => `${NF.format(d.n)} rows have fuel but no cost`, text: (d) => `“${d.sample || "—"}” — put the amount on the day of refuelling, or leave the fuel cell empty.` },
      cost_no_fuel: { title: (d) => `${NF.format(d.n)} rows have a cost but no litres`, text: (d) => `“${d.sample || "—"}” — with both the amount and the litres, economy can be computed.` },
      economy_high: { title: (d) => `${NF.format(d.n)} vehicles return over 25 km per litre`, text: (d) => `“${d.car || d.sample || "—"}” — total distance over total fuel gives ${NF.format(d.v)} km/L. Check the litres or the distance.` },
      economy_low: { title: (d) => `${NF.format(d.n)} vehicles return under 2 km per litre`, text: (d) => `“${d.car || d.sample || "—"}” — economy is ${NF.format(d.v)} km/L. Check for trips whose fuel was not recorded.` },
      purpose_missing: { title: (d) => `${NF.format(d.n)} rows with no purpose`, text: (d) => `“${d.sample || "—"}” — without a purpose the official use cannot be seen.` },
      dest_missing: { title: (d) => `${NF.format(d.n)} rows with no destination`, text: (d) => `“${d.sample || "—"}” — without a destination the distance has little to stand on.` },
      private_use: { title: (d) => `${NF.format(d.n)} rows carry a personal-use word`, text: (d) => `“${d.sample || "—"}” — purpose or note mentions personal or family use. Check the approval and the reason.` },
      holiday_no_reason: { title: (d) => `${NF.format(d.n)} weekend rows lack purpose or destination`, text: (d) => `“${d.sample || "—"}” — a trip on a rest day needs a clearer reason.` },
      close_missing: { title: (d) => `${NF.format(d.n)} rows have no closing date`, text: (d) => `“${d.sample || "—"}” — the month was never closed for this row. Close within the 5th of the following month.` },
      close_late: { title: (d) => `${NF.format(d.n)} rows closed after the 5th`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.v)} days past ${d.due}. Where the agency sets another closing day, use that date.` },
      close_early: { title: (d) => `${NF.format(d.n)} rows closed before the trip`, text: (d) => `“${d.sample || "—"}” — a month cannot be closed before the trip. Check whether the dates were swapped.` },
      accident_no_repair: { title: (d) => `${NF.format(d.n)} rows report an incident with no repair date`, text: (d) => `“${d.sample || "—"}” — if the car was repaired or checked, add the repair book's intake date and cost.` },
      repair_no_date: { title: (d) => `${NF.format(d.n)} rows carry a repair cost but no date`, text: (d) => `“${d.sample || "—"}” — an amount alone does not say when the repair happened.` },
      repair_before_trip: { title: (d) => `${NF.format(d.n)} rows were repaired before the trip`, text: (d) => `“${d.sample || "—"}” — if the repair came before this trip, check the date.` },
    },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-cars", "#k-km", "#k-mismatch"]) $(id).textContent = "0";
  $("#k-cars").textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#dist-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  for (const id of ["#map-note", "#dist-note", "#ident-note", "#ident-hint"]) $(id).textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready({ ...r.stats, ruleDate: r.ruleDate });
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderDist(r);
  renderTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.data.n || f.rows.length || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} ${fmtDate(row.date)}${row.sub ? ` · ${row.sub}` : ""}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-cars").textContent = NF.format(r.stats.cars);
  $("#k-km").textContent = kmf(r.stats.km);
  $("#k-mismatch").textContent = NF.format(r.stats.mismatch);
}

function renderDist(r) {
  const box = $("#dist-chart");
  box.innerHTML = "";
  const max = r.rowScore.reduce((m, x) => Math.max(m, x.km || 0), 0) || 1;
  for (const row of r.rowScore) {
    const full = r.rows.find((x) => x.i === row.i);
    const c = full ? classifyRow(full) : null;
    const gap = c && c.kmDiff !== null && c.kmDiff > 1;
    const kind = gap ? "late" : c && c.hasKm ? "ontime" : "open";
    const el = document.createElement("div");
    el.className = "drow";
    el.dataset.k = gap ? "gap" : kind;
    const name = document.createElement("span");
    name.className = "drow__name";
    name.textContent = `${row.title} ${fmtDate(row.date).slice(5)}`;
    const track = document.createElement("span");
    track.className = "drow__track";
    const fill = document.createElement("i");
    const km = row.km || 0;
    fill.style.width = `${Math.max(1.5, Math.min(100, (km / max) * 100))}%`;
    fill.dataset.k = gap ? "gap" : c && c.hasKm ? "ontime" : "open";
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "drow__val";
    val.textContent = gap ? `${NF.format(km)} (${NF.format(c.kmCalc)})` : c && c.hasKm ? `${NF.format(km)} km` : "—";
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#dist-note").textContent = t.distNote(r.stats.mismatch, r.stats.rows);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    distance: !c.hasKm || !c.hasOdo0 || !c.hasOdo1 || c.odoBack || (c.kmDiff !== null && c.kmDiff > 1),
    clock: c.moved && (!c.hasDepart || !c.hasArrive || c.clockOrder || c.speedHigh || c.durationLong),
    purpose: !c.hasPurpose || !c.hasDest || c.privateUse,
    close: !c.hasClose || c.closeLate || c.closeBefore,
  };
}

function renderTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classifyRow(row);
    const verdict = rowVerdict(row);
    const cells = [
      [`${clip(row.carRaw || "—", 12)} · ${fmtDate(c.date).slice(5)}`, ""],
      [clip(row.driverRaw || "—", 10), ""],
      [c.hasKm ? `${NF.format(c.km)} km` : "—", !c.hasKm ? "bad" : ""],
      [c.kmCalc === null ? "—" : `${NF.format(c.kmCalc)} km`, c.kmDiff !== null && c.kmDiff > 1 ? "bad" : ""],
      [VERDICT[EN ? "en" : "ko"][verdict] || verdict, verdict === "ontime" || verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("fleetbook-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "fleetbook", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: { ...state.stats, cars: state.stats.cars },
      findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("fleetbook-log.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Run-log review — Fleetbook" : "운행일지 판정 — Fleetbook"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("fleetbook-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("fleetbook-log.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
