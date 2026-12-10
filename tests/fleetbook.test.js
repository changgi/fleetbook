import { describe, it, expect } from "vitest";
import {
  analyze, parseDate, parseTime, parseNum, closeDeadline, dayKindOf, isAccident,
  classifyRow, rowVerdict, toCsv, gradeOf, bandOf, fmtDate, fmtHour,
  AXES, parseTable, parseCsvLine, RULE_DATE, CLOSE_DAY,
} from "../assets/fleetbook.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

const row = (over = {}) => ({
  dateRaw: "2026-11-04", carRaw: "12가3456", kindRaw: "평일", tripnoRaw: "T-1101",
  driverRaw: "김성호", deptRaw: "총무과", userRaw: "박서준", purposeRaw: "문서 이송",
  destRaw: "성남시청", viaRaw: "판교", departRaw: "09:10", arriveRaw: "10:05",
  kmRaw: "18", odo0Raw: "48210", odo1Raw: "48228", fuelRaw: "0", fuelcostRaw: "0",
  approveRaw: "결재", closeRaw: "2026-12-03", accidentRaw: "무", repairRaw: "", repaircostRaw: "", noteRaw: "",
  ...over,
});

describe("값 읽기", () => {
  it("날짜 세 표기를 같은 날로 읽고, 없는 날은 버린다", () => {
    expect(parseDate("2026-11-04")).toBe(Date.UTC(2026, 10, 4));
    expect(parseDate("2026.11.4.")).toBe(Date.UTC(2026, 10, 4));
    expect(parseDate("2026년 11월 4일")).toBe(Date.UTC(2026, 10, 4));
    expect(parseDate("11-04")).toBeNull();
    expect(parseDate("2026-02-31")).toBeNull();
    expect(parseDate("없음")).toBeNull();
  });

  it("시각을 분으로 읽는다", () => {
    expect(parseTime("09:10")).toBe(550);
    expect(parseTime("9:05")).toBe(545);
    expect(parseTime("09시 10분")).toBe(550);
    expect(parseTime("")).toBeNull();
    expect(parseTime("25:00")).toBeNull();
  });

  it("거리·금액의 쉼표를 걷어 낸다", () => {
    expect(parseNum("48,210")).toBe(48210);
    expect(parseNum("1,234.5")).toBe(1234.5);
    expect(parseNum("0")).toBe(0);
    expect(parseNum("—")).toBeNull();
  });

  it("마감 기한은 다음 달 5일이다", () => {
    expect(fmtDate(closeDeadline(Date.UTC(2026, 10, 4)))).toBe("2026-12-05");
    expect(fmtDate(closeDeadline(Date.UTC(2026, 11, 31)))).toBe("2027-01-05");
    expect(CLOSE_DAY).toBe(5);
  });

  it("요일과 표기로 평일·토요일·공휴일을 가른다", () => {
    expect(dayKindOf("", Date.UTC(2026, 10, 7))).toBe("sat");
    expect(dayKindOf("", Date.UTC(2026, 10, 8))).toBe("holiday");
    expect(dayKindOf("", Date.UTC(2026, 10, 4))).toBe("weekday");
    expect(dayKindOf("평일", Date.UTC(2026, 10, 7))).toBe("weekday");
    expect(dayKindOf("공휴일", Date.UTC(2026, 10, 4))).toBe("holiday");
  });

  it("사고 표기를 참·거짓으로 가른다", () => {
    expect(isAccident("유")).toBe(true);
    expect(isAccident("있음")).toBe(true);
    expect(isAccident("무")).toBe(false);
    expect(isAccident("없음")).toBe(false);
    expect(isAccident("")).toBe(false);
  });
});

describe("행의 셈", () => {
  it("계기판 차이와 운행거리를 견준다", () => {
    const c = classifyRow(row());
    expect(c.kmCalc).toBe(18);
    expect(c.kmDiff).toBe(0);
    expect(c.hasKm).toBe(true);
    expect(classifyRow(row({ kmRaw: "30" })).kmDiff).toBe(12);
  });

  it("걸린 시간과 평균속도를 낸다", () => {
    const c = classifyRow(row());
    expect(c.hours).toBe(0.9);
    expect(c.speed).toBe(19.6);
    expect(c.moved).toBe(true);
    const fast = classifyRow(row({ kmRaw: "150", odo1Raw: "48360", arriveRaw: "10:10" }));
    expect(fast.speed).toBe(150);
    expect(fast.speedHigh).toBe(true);
  });

  it("자정을 넘긴 운행을 다음 날로 잇는다", () => {
    const c = classifyRow(row({ departRaw: "22:00", arriveRaw: "01:00" }));
    expect(c.overnight).toBe(true);
    expect(c.hours).toBe(3);
    expect(c.clockOrder).toBe(false);
  });

  it("출발보다 이른 도착을 뒤집힘으로 잡는다", () => {
    const c = classifyRow(row({ departRaw: "11:00", arriveRaw: "09:30" }));
    expect(c.hours).toBeNull();
    expect(c.clockOrder).toBe(true);
    expect(c.durationLong).toBe(false);
  });

  it("주유한 행에서만 연비를 낸다", () => {
    expect(classifyRow(row()).economy).toBeNull();
    expect(classifyRow(row({ fuelRaw: "2", fuelcostRaw: "4000" })).economy).toBe(9);
  });

  it("마감 기한과 마감일을 견준다", () => {
    expect(classifyRow(row({ closeRaw: "2026-12-09" })).closeLate).toBe(true);
    expect(classifyRow(row({ closeRaw: "2026-12-05" })).closeLate).toBe(false);
    expect(classifyRow(row({ closeRaw: "2026-10-30" })).closeBefore).toBe(true);
    expect(classifyRow(row({ closeRaw: "" })).hasClose).toBe(false);
  });
});

describe("표본 판정", () => {
  it("어긋난 대장 — 71.5 C, 지적 17건", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(71.5);
    expect(bad.grade).toBe("C");
    expect(bad.findings.length).toBe(17);
    expect(bad.stats.highCount).toBe(9);
    expect(bad.stats.medCount).toBe(6);
    expect(bad.stats.lowCount).toBe(2);
  });

  it("어긋난 대장의 셈이 맞는다", () => {
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.cars).toBe(2);
    expect(bad.stats.km).toBe(592);
    expect(bad.stats.mismatch).toBe(2);
    expect(bad.stats.closeMissing).toBe(3);
    expect(bad.stats.closeLate).toBe(3);
    expect(bad.stats.privateUse).toBe(1);
    expect(bad.stats.weekend).toBe(1);
    expect(bad.stats.avgSpeed).toBe(42);
    expect(bad.band).toBe("blocked");
  });

  it("끝까지 맞는 대장 — 100.0 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.band).toBe("ready");
    expect(AXES.every((a) => clean.axes[a.key] === a.max)).toBe(true);
  });

  it("영문 대장도 같은 점수를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.findings.length).toBe(bad.findings.length);
    expect(cleanEn.score).toBe(100);
    expect(cleanEn.findings.length).toBe(0);
    expect(badEn.stats.km).toBe(bad.stats.km);
    expect(badEn.stats.mismatch).toBe(bad.stats.mismatch);
  });

  it("여덟 신호의 몫을 다하면 100이다", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES.length).toBe(8);
  });

  it("신호마다 걸린 행을 따로 센다", () => {
    const codes = bad.findings.map((f) => f.code);
    expect(codes).toContain("km_mismatch");
    expect(codes).toContain("odo_break");
    expect(codes).toContain("private_use");
    expect(codes).toContain("accident_no_repair");
    expect(codes).toContain("close_late");
    expect(bad.axes.distance).toBeLessThan(16);
    expect(bad.axes.formula === undefined).toBe(true);
  });

  it("빈 대장과 머리글 없는 대장을 가른다", () => {
    expect(analyze("").error).toBe("empty");
    expect(analyze("가,나,다\n1,2,3").error).toBe("header");
  });

  it("탭으로 나눈 표도 읽는다", () => {
    const t = "일자\t차량번호\t운전자\n2026-11-04\t12가3456\t김성호";
    const r = analyze(t);
    expect(r.ok).toBe(true);
    expect(r.rows.length).toBe(1);
  });
});

describe("판정과 내보내기", () => {
  it("등급과 단계를 점수로 가른다", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(90)).toBe("A");
    expect(gradeOf(80)).toBe("B");
    expect(gradeOf(65)).toBe("C");
    expect(gradeOf(40)).toBe("D");
    expect(bandOf(95)).toBe("ready");
    expect(bandOf(80)).toBe("partial");
    expect(bandOf(50)).toBe("poor");
    expect(bandOf(95, true)).toBe("blocked");
  });

  it("행마다 판정을 하나 고른다", () => {
    expect(rowVerdict(row())).toBe("ontime");
    expect(rowVerdict(row({ kmRaw: "30" }))).toBe("distance");
    expect(rowVerdict(row({ closeRaw: "" }))).toBe("open");
    expect(rowVerdict(row({ purposeRaw: "개인 용무" }))).toBe("purpose");
    expect(rowVerdict(row({ closeRaw: "2026-12-20" }))).toBe("late");
  });

  it("CSV로 대장과 판정을 내보낸다", () => {
    const ko = toCsv(bad, "ko");
    const en = toCsv(bad, "en");
    expect(ko.split("\n").length).toBe(13);
    expect(ko.split("\n")[0]).toContain("판정");
    expect(en.split("\n")[0]).toContain("Verdict");
    expect(ko.split("\n")[1]).toContain("12가3456");
  });

  it("시각과 시간을 사람이 읽는 꼴로 낸다", () => {
    expect(fmtHour(1.5)).toBe("1.5h");
    expect(fmtHour(3)).toBe("3h");
    expect(fmtHour(null)).toBe("—");
    expect(fmtDate(null)).toBe("—");
  });

  it("CSV 한 줄의 따옴표를 지킨다", () => {
    expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]);
    expect(parseCsvLine('"그는 ""좋다""고 했다",2', ",")).toEqual(['그는 "좋다"고 했다', "2"]);
  });

  it("표 머리글의 열 이름을 알아본다", () => {
    const table = parseTable(SAMPLE_CLEAN_KO);
    expect(table.ok).toBe(true);
    expect(table.map.car).toBeDefined();
    expect(table.map.odo1).toBeDefined();
    expect(table.rows.length).toBe(12);
    expect(RULE_DATE).toBe("2026-12-10");
  });
});
