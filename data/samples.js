/*!
 * samples.js — 표본 운행일지. 값은 모두 가설이며 실제 기관·차량·사람과 관계없다.
 * KO/EN 두 벌을 같은 사건 흐름으로 적어, 같은 셈이 두 언어에서 같은 점수를 내는지 확인한다.
 */

export const SAMPLE_BAD_KO = `일자,차량번호,구분,배차번호,운전자,사용부서,사용자,용무,목적지,경유지,출발,도착,운행거리,전일누계,금일누계,유류,유류비,확인,마감일,사고,정비일,정비비,비고
2026-11-02,12가3456,평일,T-1101,김성호,총무과,박서준,문서 이송,성남시청,,09:10,10:05,18,48210,48228,0,0,결재,,무,,,
2026-11-02,12가3456,평일,T-1102,김성호,기록관리과,정하윤,,수원 기록관,,10:00,11:30,30,48228,48258,0,0,결재,2026-12-05,무,,,
2026-11-03,12가3456,평일,T-1103,김성호,시설과,최민지,현장 점검,과천 청사,,10:00,11:40,52,48258,48322,0,0,,2026-12-09,무,,,
2026-11-04,34나7890,평일,,이만수,총무과,박서준,물품 운송,인천 물류센터,,09:00,10:30,64,91440,91498,0,0,,2026-12-03,무,,,
2026-11-05,34나7890,평일,,이만수,기록관리과,정하윤,자료 인수,서울 기록관,,13:00,15:20,88,91498,91586,45,68000,결재,2026-12-08,무,,,
2026-11-06,12가3456,평일,T-1106,,총무과,박서준,주유,지정주유소,,16:40,17:00,0,48322,48322,45,,결재,,무,,,
2026-11-10,12가3456,평일,T-1107,김성호,,한지호,감사 자료 이송,서울 청사,,11:00,09:30,64,48322,48386,0,0,결재,2026-12-04,무,,,
2026-11-12,12가3456,평일,,김성호,감사담당관,한지호,현장 확인,하남 청사,,09:00,10:00,150,48386,48536,0,0,결재,2026-12-05,무,,,
2026-11-14,34나7890,토요일,T-1109,이만수,총무과,박서준,,성남시청 대강당,,07:30,12:00,38,91632,91670,0,0,사전결재,2026-12-04,무,,,
2026-11-18,12가3456,평일,T-1110,김성호,기록관리과,정하윤,개인 용무,인재개발원,,09:20,11:00,48,48536,48584,0,0,결재,2026-12-05,무,,,
2026-11-20,34나7890,평일,T-1111,이만수,시설과,최민지,정기 점검 이동,,,14:00,15:20,,91670,91696,0,,결재,2026-12-09,무,,,
2026-11-23,34나7890,평일,T-1112,이만수,총무과,박서준,행사 지원,분당 청사,,09:00,10:00,40,91690,91730,0,0,결재,,유,,,
`;

export const SAMPLE_CLEAN_KO = `일자,차량번호,구분,배차번호,운전자,사용부서,사용자,용무,목적지,경유지,출발,도착,운행거리,전일누계,금일누계,유류,유류비,확인,마감일,사고,정비일,정비비,비고
2026-11-02,12가3456,평일,T-1101,김성호,총무과,박서준,문서 이송,성남시청,판교,09:10,10:05,18,48210,48228,0,0,결재,2026-12-02,무,,,
2026-11-02,34나7890,평일,T-1102,이만수,기록관리과,정하윤,업무협의,수원 기록관,안양,13:30,15:00,42,91340,91382,0,0,결재,2026-12-02,무,,,
2026-11-03,12가3456,평일,T-1103,김성호,시설과,최민지,현장 점검,과천 청사,양재,10:00,11:40,52,48228,48280,0,0,결재,2026-12-03,무,,,
2026-11-04,34나7890,평일,T-1104,이만수,총무과,박서준,물품 운송,인천 물류센터,시흥,09:00,10:30,58,91382,91440,0,0,결재,2026-12-03,무,,,
2026-11-05,12가3456,평일,T-1105,김성호,기록관리과,정하윤,자료 인수,서울 기록관,성남,13:00,15:20,88,48280,48368,0,0,결재,2026-12-03,무,,,
2026-11-06,12가3456,평일,T-1106,김성호,총무과,박서준,주유,지정주유소,,16:40,17:00,0,48368,48368,45,72000,결재,2026-12-03,무,,,월 정기 주유
2026-11-09,34나7890,평일,T-1107,이만수,시설과,최민지,현장 점검,수원 청사,의왕,10:30,12:10,46,91440,91486,0,0,결재,2026-12-04,무,,,
2026-11-12,12가3456,평일,T-1108,김성호,감사담당관,한지호,감사 자료 이송,서울 청사,성남,08:50,10:30,64,48368,48432,0,0,결재,2026-12-04,무,,,
2026-11-14,34나7890,토요일,T-1109,이만수,총무과,박서준,행사 지원,성남시청 대강당,판교,07:30,12:00,38,91486,91524,0,0,사전결재,2026-12-04,무,,,토요 행사 수송
2026-11-18,12가3456,평일,T-1110,김성호,기록관리과,정하윤,교육 지원,인재개발원,과천,09:20,11:00,48,48432,48480,0,0,결재,2026-12-05,무,,,
2026-11-24,34나7890,평일,T-1111,이만수,시설과,최민지,정기 점검 이동,분당 청사,정자,14:00,15:20,26,91524,91550,0,0,결재,2026-12-05,무,,,
2026-11-26,12가3456,평일,T-1112,김성호,감사담당관,한지호,현장 확인,하남 청사,성남,09:00,10:10,34,48480,48514,0,0,결재,2026-12-05,무,,,
`;

export const SAMPLE_BAD_EN = `Date,Vehicle,Day,Trip no,Driver,Unit,User,Purpose,Destination,Via,Depart,Arrive,Distance (km),Odo start,Odo end,Fuel (L),Fuel cost,Approval,Month close,Incident,Repair date,Repair cost,Note
2026-11-02,12GA3456,Weekday,T-1101,Kim Seong-ho,General affairs,Park Seo-jun,Document delivery,Seongnam city hall,,09:10,10:05,18,48210,48228,0,0,Approved,,No,,,
2026-11-02,12GA3456,Weekday,T-1102,Kim Seong-ho,Records division,Jeong Ha-yun,,Suwon archives,,10:00,11:30,30,48228,48258,0,0,Approved,2026-12-05,No,,,
2026-11-03,12GA3456,Weekday,T-1103,Kim Seong-ho,Facilities division,Choi Min-ji,Site inspection,Gwacheon building,,10:00,11:40,52,48258,48322,0,0,,2026-12-09,No,,,
2026-11-04,34NA7890,Weekday,,Lee Man-su,General affairs,Park Seo-jun,Supply transport,Incheon logistics centre,,09:00,10:30,64,91440,91498,0,0,,2026-12-03,No,,,
2026-11-05,34NA7890,Weekday,,Lee Man-su,Records division,Jeong Ha-yun,Records handover,Seoul archives,,13:00,15:20,88,91498,91586,45,68000,Approved,2026-12-08,No,,,
2026-11-06,12GA3456,Weekday,T-1106,,General affairs,Park Seo-jun,Refuelling,Designated station,,16:40,17:00,0,48322,48322,45,,Approved,,No,,,
2026-11-10,12GA3456,Weekday,T-1107,Kim Seong-ho,,Han Ji-ho,Audit document delivery,Seoul building,,11:00,09:30,64,48322,48386,0,0,Approved,2026-12-04,No,,,
2026-11-12,12GA3456,Weekday,,Kim Seong-ho,Audit office,Han Ji-ho,Site confirmation,Hanam building,,09:00,10:00,150,48386,48536,0,0,Approved,2026-12-05,No,,,
2026-11-14,34NA7890,Saturday,T-1109,Lee Man-su,General affairs,Park Seo-jun,,Seongnam city hall hall,,07:30,12:00,38,91632,91670,0,0,Pre-approved,2026-12-04,No,,,
2026-11-18,12GA3456,Weekday,T-1110,Kim Seong-ho,Records division,Jeong Ha-yun,Personal errand,Training institute,,09:20,11:00,48,48536,48584,0,0,Approved,2026-12-05,No,,,
2026-11-20,34NA7890,Weekday,T-1111,Lee Man-su,Facilities division,Choi Min-ji,Inspection travel,,,14:00,15:20,,91670,91696,0,,Approved,2026-12-09,No,,,
2026-11-23,34NA7890,Weekday,T-1112,Lee Man-su,General affairs,Park Seo-jun,Event support,Bundang building,,09:00,10:00,40,91690,91730,0,0,Approved,,Yes,,,
`;

export const SAMPLE_CLEAN_EN = `Date,Vehicle,Day,Trip no,Driver,Unit,User,Purpose,Destination,Via,Depart,Arrive,Distance (km),Odo start,Odo end,Fuel (L),Fuel cost,Approval,Month close,Incident,Repair date,Repair cost,Note
2026-11-02,12GA3456,Weekday,T-1101,Kim Seong-ho,General affairs,Park Seo-jun,Document delivery,Seongnam city hall,Pangyo,09:10,10:05,18,48210,48228,0,0,Approved,2026-12-02,No,,,
2026-11-02,34NA7890,Weekday,T-1102,Lee Man-su,Records division,Jeong Ha-yun,Business meeting,Suwon archives,Anyang,13:30,15:00,42,91340,91382,0,0,Approved,2026-12-02,No,,,
2026-11-03,12GA3456,Weekday,T-1103,Kim Seong-ho,Facilities division,Choi Min-ji,Site inspection,Gwacheon building,Yangjae,10:00,11:40,52,48228,48280,0,0,Approved,2026-12-03,No,,,
2026-11-04,34NA7890,Weekday,T-1104,Lee Man-su,General affairs,Park Seo-jun,Supply transport,Incheon logistics centre,Siheung,09:00,10:30,58,91382,91440,0,0,Approved,2026-12-03,No,,,
2026-11-05,12GA3456,Weekday,T-1105,Kim Seong-ho,Records division,Jeong Ha-yun,Records handover,Seoul archives,Seongnam,13:00,15:20,88,48280,48368,0,0,Approved,2026-12-03,No,,,
2026-11-06,12GA3456,Weekday,T-1106,Kim Seong-ho,General affairs,Park Seo-jun,Refuelling,Designated station,,16:40,17:00,0,48368,48368,45,72000,Approved,2026-12-03,No,,,Monthly refuelling
2026-11-09,34NA7890,Weekday,T-1107,Lee Man-su,Facilities division,Choi Min-ji,Site inspection,Suwon building,Uiwang,10:30,12:10,46,91440,91486,0,0,Approved,2026-12-04,No,,,
2026-11-12,12GA3456,Weekday,T-1108,Kim Seong-ho,Audit office,Han Ji-ho,Audit document delivery,Seoul building,Seongnam,08:50,10:30,64,48368,48432,0,0,Approved,2026-12-04,No,,,
2026-11-14,34NA7890,Saturday,T-1109,Lee Man-su,General affairs,Park Seo-jun,Event support,Seongnam city hall hall,Pangyo,07:30,12:00,38,91486,91524,0,0,Pre-approved,2026-12-04,No,,,Saturday event transport
2026-11-18,12GA3456,Weekday,T-1110,Kim Seong-ho,Records division,Jeong Ha-yun,Training support,Training institute,Gwacheon,09:20,11:00,48,48432,48480,0,0,Approved,2026-12-05,No,,,
2026-11-24,34NA7890,Weekday,T-1111,Lee Man-su,Facilities division,Choi Min-ji,Inspection travel,Bundang building,Jeongja,14:00,15:20,26,91524,91550,0,0,Approved,2026-12-05,No,,,
2026-11-26,12GA3456,Weekday,T-1112,Kim Seong-ho,Audit office,Han Ji-ho,Site confirmation,Hanam building,Seongnam,09:00,10:10,34,48480,48514,0,0,Approved,2026-12-05,No,,,
`;

export function sample(kind, lang = "ko") {
  const isEn = lang === "en";
  if (kind === "clean") return isEn ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return isEn ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}
