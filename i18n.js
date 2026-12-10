/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Fleetbook — 차 한 대, 한 달의 운행": "Fleetbook — one car, one month of runs",
"대장 넣기로 바로 가기": "Skip to the log",
"Fleetbook 홈": "Fleetbook home",
"공무용 차량 운행일지 점검": "Official vehicle run-log check",
"주요 섹션": "Main sections",
"대장": "Log",
"판정": "Verdict",
"차량별": "By vehicle",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"차 한 대,": "One car,",
"한 달의 운행": "one month of runs",
"운행일지는 차를 쓴 사람이 그날 적고, 총괄부서가 달마다 마감합니다. 그때 확인하는 것은 네 가지입니다 — 떠난 곳의 계기판과 돌아온 곳의 계기판 차이가 적어 넣은 운행거리와 같은가, 출발과 도착 시각 사이에 차가 갈 수 있는 거리인가, 유류는 실제로 수령한 날에만 적혔는가, 그리고 그 운행에 용무와 목적지와 확인이 붙었는가. 이 도구는 운행일지 한 달치를 여덟 신호에 견주어, 거리와 누계가 어긋난 행, 시각이 뒤집힌 행, 마감이 비었거나 늦은 행을 행 번호로 먼저 짚습니다. 다음 달 5일 마감을 앞두고, 또는 차량 운영 현황을 보고하기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.": "The person who used the car writes the run log that day, and the fleet office closes it every month. Four things are checked there — whether the difference between the reading on leaving and the reading on return matches the distance written down, whether the distance is one the car could cover between the departure and arrival times, whether fuel was recorded only on the day it was actually drawn, and whether the trip carries a purpose, a destination and an approval. This tool sets a month of run-log rows against eight signals and points, row by row, to distances that disagree with the odometer, times that run backwards, and months left unclosed or closed late. Run it before the 5th-of-the-month close, or before reporting how the vehicles were used. The log is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 일지 넣기": "Check my own log",
"판정 기준": "How it judges",
"표본 운행": "sample trips",
"판정 신호": "signals",
"대장 항목": "log fields",
"전송": "sent",
"표본 운행일지 판정 요약": "Sample run-log verdict summary",
"표본 · 가상 운행일지 12행": "Sample · 12 fictional entries",
"12행 · 23열": "12 rows · 23 fields",
"지적 17건": "17 findings",
"행 상태 분포 — 정상 5 · 마감 없음 3 · 마감 지연 3 · 거리 불일치 1": "Row state mix — 5 clear · 3 not closed · 3 closed late · 1 distance gap",
"정상": "Clear",
"마감 없음": "Not closed",
"마감 지연": "Closed late",
"거리 불일치": "Distance gap",
"차량 · 일자": "Vehicle · day",
"어긋난 자리": "Where it fails",
"12가3456 · 11-12": "12GA3456 · 11-12",
"속도 이상": "Speed out of range",
"60분에 150km — 시속 150km": "150 km in 60 minutes — 150 km/h",
"34나7890 · 11-20": "34NA7890 · 11-20",
"거리 없음": "No distance",
"계기판은 있는데 운행거리 공란": "Odometer filled, distance blank",
"34나7890 · 11-23": "34NA7890 · 11-23",
"사고 미정비": "Incident, no repair",
"사고 '유', 정비일 없음": "Incident 'yes', no repair date",
"사적 사용 의심": "Personal use suspected",
"01 — 대장": "01 — Log",
"차 한 대에 한 줄이면 됩니다": "One line per car is enough",
"머리글 한 줄과 운행 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 일자는 2026-11-04 형식이 가장 안전하고, 출발·도착은 09:10처럼 적습니다. 구분에는 평일·토요일·공휴일을 적습니다 — 공휴일은 달력 정보가 없어 대장 표기를 따르고, 비워 두면 요일로 정합니다. 운행거리와 전일누계·금일누계는 계기판에 적힌 숫자를 그대로 옮기세요. 유류와 유류비는 실제로 주유한 날에만 적고, 주유하지 않은 날은 0이나 빈칸으로 둡니다. 확인에는 결재 여부를, 마감일에는 그 달 대장을 마감한 날을 적습니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per trip. Commas and tabs both work, and a table copied from Excel pastes straight in. Dates in 2026-11-04 form are safest, and departure and arrival are written as 09:10. The day column takes weekday, Saturday or holiday — a holiday follows the log because the page has no calendar, and a blank is settled by the weekday. Copy the distance and the opening and closing odometer readings exactly as they appear on the meter. Record fuel and its cost only on the day of refuelling, and leave 0 or blank otherwise. Write the approval in its column, and the day the month was closed in the closing column. The log is read inside the browser only.",
"공무용 차량 운행일지": "Official vehicle run log",
"대장 파일 고르기": "Choose a log file",
"표본 — 거리와 마감이 어긋난 대장": "Sample — distance and close out of line",
"표본 — 끝까지 맞는 대장": "Sample — a log that matches to the end",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 일자, 차량번호, 구분, 배차번호, 운전자, 사용부서, 사용자, 용무, 목적지, 경유지, 출발, 도착, 운행거리, 전일누계, 금일누계, 유류, 유류비, 확인, 마감일, 사고, 정비일, 정비비, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — date, vehicle, day, trip no, driver, unit, user, purpose, destination, via, depart, arrive, distance, odo start, odo end, fuel, fuel cost, approval, month close, incident, repair date, repair cost, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 일지는 끝까지 맞는가": "Does this log hold to the end?",
"여덟 신호는 각각 다른 자리를 봅니다. 차량·일자는 차량번호와 일자와 운전자로 그 운행을 특정할 수 있는가, 배차·확인은 배차번호와 결재가 남았는가, 운행시간은 출발과 도착이 뒤집히지 않았고 그 시간에 갈 수 있는 거리인가, 거리·누계는 금일누계에서 전일누계를 뺀 값이 운행거리와 같은가, 유류는 수령량과 유류비가 짝을 이루고 차량 연비가 상식 범위인가, 용무·공용성은 용무와 목적지가 있고 사적인 용무가 아닌가, 월 마감은 마감일이 있고 다음 달 5일을 넘지 않았는가, 정비·사고는 사고와 정비가 대장에 남았는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃고, 해당 행이 없는 신호는 만점으로 둡니다.": "Each of the eight signals looks at a different place. Vehicle and day: can the trip be fixed by number, date and driver? Dispatch and approval: are the trip number and the approval on file? Running time: do departure and arrival run forwards, and could the car cover that distance in that time? Distance and odometer: does the closing reading minus the opening reading equal the distance written? Fuel: do litres and cost come in pairs, and is the vehicle's economy within a sane range? Purpose: are there a purpose and a destination, and is the purpose not a private one? Month close: is there a closing date, and is it inside the 5th of the following month? Repair and incident: are the incident and the repair on the log? Each signal loses points in proportion to the rows it catches, and a signal with no applicable row keeps its full marks.",
"일지 점수": "Log score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 차량별": "03 — By vehicle",
"어느 행부터 다시 볼까": "Which row to look at first",
"막대 하나가 운행 한 건이고, 길이는 그 행에 차량·일자·배차·시간·거리·용무·마감·정비가 얼마나 붙었는지입니다. 낮은 행은 “아직 거리와 마감을 확인할 수 없는 행”입니다. 아래 거리 막대는 행마다 적어 넣은 운행거리이고, 빨간 막대는 계기판 차이와 맞지 않는 행입니다 — 값 옆의 괄호가 계기판으로 계산한 거리입니다.": "One bar is one trip, and its length is how much vehicle, day, dispatch, time, distance, purpose, close and repair that row carries. A low row is one whose distance and close cannot yet be confirmed. The bars below are the distance written on each row, and a red bar is one that disagrees with the odometer — the figure in brackets is what the odometer computes.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"운행 행": "Run rows",
"차량": "Vehicles",
"운행거리 합": "Total distance",
"거리 — 적은 값과 계기판 차이": "Distance — written value against the odometer",
"일치": "Match",
"불일치 (옆 값 = 계기판 차이)": "Gap (value beside = odometer difference)",
"차량·일자·판정": "Vehicle, day, verdict",
"문제 유형 필터": "Issue filter",
"거리": "Distance",
"시간": "Time",
"용무": "Purpose",
"마감": "Close",
"운전자": "Driver",
"계기판": "Odometer",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 거리가 어긋난 행은 계기판 사진이나 차량 단말 기록에서 전일누계와 금일누계를 다시 옮겨 적으세요 — 둘의 차이가 운행거리입니다. 마감일이 빈 행은 그 달 대장을 마감한 날을 적고, 다음 달 5일을 넘겼다면 늦은 사유를 함께 남깁니다. 사고가 ‘유’인데 정비일이 없는 행은 정비대장의 접수일과 비용을 확인해 붙입니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. For a row whose distance disagrees, copy the opening and closing readings again from the odometer photo or the vehicle terminal — their difference is the distance. For a row with no closing date, write the day the month was closed, and add the reason where it passed the 5th of the following month. For a row with an incident and no repair date, add the repair book's intake date and cost. After fixing, run the same log again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 행 가운데 몇 행인지, 어느 차량과 어떤 마감 기한으로 보았는지를 함께 적습니다. 이 보고서는 운행이 적법했다거나 사적 사용이었다고 판정하지 않고, 누구의 책임을 묻지도 않으며, 감사나 징계를 대신하지 않습니다. 마감 전에 다시 볼 자리를 정리할 뿐입니다.": "How many rows out of how many, and against which vehicles and which closing deadline. This report does not find that any trip was lawful or personal, holds no one responsible, and does not replace an audit or a disciplinary action. It only lists what to look at again before the close.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"운행일지는 쓴 사람이 그날 적는다": "The driver writes the log that day",
"「공무용 차량 관리 규정」 제10조는 차량을 정당한 사유 없이 개인적 용도로 쓰지 못하게 하고, 공무용 차량임을 표시하게 합니다. 기관 예규의 차량운행일지 서식은 일자, 소속, 차량번호, 관리운전원, 사용자, 용무, 목적지, 경유지, 운행시간, 운행거리와 누계, 유류, 확인(결재)을 적도록 합니다. 이 도구는 그 칸들이 비었는지, 용무에 사적 사용을 가리키는 말이 있는지를 봅니다.": "Article 10 of the Official Vehicle Management Regulation forbids using a vehicle for private purposes without a justifiable reason and requires official vehicles to be marked. The run-log form in agency rules records the date, unit, vehicle number, managing driver, user, purpose, destination, waypoints, running time, distance and readings, fuel, and approval. This tool looks at whether those cells are empty, and whether the purpose carries a word that points to private use.",
"거리는 계기판으로 검산한다": "Distance is checked against the odometer",
"운행거리는 금일누계에서 전일누계를 뺀 값과 같아야 하고, 같은 차량의 다음 행 전일누계는 앞 행의 금일누계와 이어져야 합니다. 시속 110km를 넘는 평균속도, 12시간을 넘는 한 건의 운행, 뒤집힌 출발·도착 시각은 다시 볼 자리입니다. 유류는 실제로 수령한 날에만 적으므로, 연비는 행마다가 아니라 차량의 총 주행거리와 총 유류로 봅니다.": "The distance should equal the closing reading minus the opening reading, and for the same vehicle the next row's opening reading should join the previous row's closing reading. An average above 110 km/h, a single trip over 12 hours, and departure and arrival that run backwards are places to look again. Fuel is written only on the day it was drawn, so economy is read from the vehicle's total distance and total fuel rather than row by row.",
"달마다 마감하고 해마다 공개한다": "Closed every month, published every year",
"기관 예규는 총괄부서가 차량관리대장과 운행일지를 달마다 마감하도록 하고, 마감일은 기관마다 다릅니다. 이 도구는 다음 달 5일을 기본값으로 두고, 기관이 다른 날을 두면 그 값이 우선입니다. 같은 규정 제11조는 차량의 정수와 운영 현황을 매년 1월 31일까지 통보하고 홈페이지 등에 공개하도록 하므로, 연말 결산 전에 한 해 일지를 한 번에 돌려 보는 데에도 씁니다.": "Agency rules have the fleet office close the vehicle register and the run log every month, and the closing day differs by agency. This tool takes the 5th of the following month as the default, and an agency that sets another day prevails. Article 11 of the same regulation requires the number of vehicles and how they were used to be reported by 31 January each year and published on the website, so the tool also serves a whole year's log before the year-end accounts.",
"낮은 점수는 “이 일지로는 운행과 거리·마감이 맞는지 확인할 수 없다”는 뜻입니다. 실제 운행 여부나 사적 사용, 담당자의 책임에 대한 판단이 아니며, 감사·징계를 대신하지 않습니다. 기관이 예규·지침으로 다른 서식이나 마감일을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “this log cannot show that the trips, distances and closes line up”. It is not a judgment on whether a trip took place, whether it was private, or on anyone's responsibility, and does not replace an audit or a disciplinary action. Where an institution sets another form or closing day by rule or guidance, that prevails. This page is not an audit or a staff appraisal.",
"공무용 차량 운행일지의 차량·일자, 배차·확인, 운행시간, 거리·누계, 유류, 용무, 월 마감, 정비·사고를 여덟 신호와 견주어, 계기판과 어긋난 거리와 빈 마감을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares the vehicle and day, dispatch and approval, running time, distance and odometer, fuel, purpose, month close and repair of an official vehicle run log against eight signals and points, row by row, to distances that disagree with the odometer and months left unclosed. The log is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Fleetbook — one car, one month of runs";
  var META_EN = {"og:locale": "en_US", "og:title": "One car, one month of runs", "og:description": "Is the distance the odometer difference, was the fuel bought that day, was the month closed by the 5th? Twelve run-log rows, checked row by row. Never sent.", "twitter:title": "Fleetbook — one car, one month of runs", "twitter:description": "Distance from the odometer, fuel from the day it was bought, close by the 5th. Eight signals on a run log.", "og:image:alt": "Fleetbook screen — eight signals on an official vehicle run log"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
