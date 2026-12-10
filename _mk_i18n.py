#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열과 영어판을 짝지어 data/i18n-pairs.json 과 i18n.js 를 만든다.

번역은 data/_nodes.json 의 순서와 같은 TR 목록으로 준다(원문을 다시 타이핑하지 않기 위해).

사용법: python3 _mk_i18n.py          (누락 보고)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
RUNTIME = pathlib.Path("/workspace/work/tpl/i18n.js")

TITLE_EN = "Fleetbook — one car, one month of runs"
META_EN = {
    "og:locale": "en_US",
    "og:title": "One car, one month of runs",
    "og:description": "Is the distance the odometer difference, was the fuel bought that day, was the month closed by the 5th? Twelve run-log rows, checked row by row. Never sent.",
    "twitter:title": "Fleetbook — one car, one month of runs",
    "twitter:description": "Distance from the odometer, fuel from the day it was bought, close by the 5th. Eight signals on a run log.",
    "og:image:alt": "Fleetbook screen — eight signals on an official vehicle run log",
}

TR = [
    "Fleetbook — one car, one month of runs",
    "Skip to the log",
    "Fleetbook home",
    "Official vehicle run-log check",
    "Main sections",
    "Log",
    "Verdict",
    "By vehicle",
    "To do",
    "Report",
    "Rules",
    "One car,",
    "one month of runs",
    "The person who used the car writes the run log that day, and the fleet office closes it every month. Four things are checked there — whether the difference between the reading on leaving and the reading on return matches the distance written down, whether the distance is one the car could cover between the departure and arrival times, whether fuel was recorded only on the day it was actually drawn, and whether the trip carries a purpose, a destination and an approval. This tool sets a month of run-log rows against eight signals and points, row by row, to distances that disagree with the odometer, times that run backwards, and months left unclosed or closed late. Run it before the 5th-of-the-month close, or before reporting how the vehicles were used. The log is neither stored nor sent.",
    "Try the sample",
    "Check my own log",
    "How it judges",
    "sample trips",
    "signals",
    "log fields",
    "sent",
    "Sample run-log verdict summary",
    "Sample · 12 fictional entries",
    "12 rows · 23 fields",
    "17 findings",
    "Row state mix — 5 clear · 3 not closed · 3 closed late · 1 distance gap",
    "Clear",
    "Not closed",
    "Closed late",
    "Distance gap",
    "Vehicle · day",
    "Where it fails",
    "12GA3456 · 11-12",
    "Speed out of range",
    "150 km in 60 minutes — 150 km/h",
    "34NA7890 · 11-20",
    "No distance",
    "Odometer filled, distance blank",
    "34NA7890 · 11-23",
    "Incident, no repair",
    "Incident 'yes', no repair date",
    "Personal use suspected",
    "01 — Log",
    "One line per car is enough",
    "A header line, then one line per trip. Commas and tabs both work, and a table copied from Excel pastes straight in. Dates in 2026-11-04 form are safest, and departure and arrival are written as 09:10. The day column takes weekday, Saturday or holiday — a holiday follows the log because the page has no calendar, and a blank is settled by the weekday. Copy the distance and the opening and closing odometer readings exactly as they appear on the meter. Record fuel and its cost only on the day of refuelling, and leave 0 or blank otherwise. Write the approval in its column, and the day the month was closed in the closing column. The log is read inside the browser only.",
    "Official vehicle run log",
    "Choose a log file",
    "Sample — distance and close out of line",
    "Sample — a log that matches to the end",
    "Judge",
    "Clear",
    "Header example — date, vehicle, day, trip no, driver, unit, user, purpose, destination, via, depart, arrive, distance, odo start, odo end, fuel, fuel cost, approval, month close, incident, repair date, repair cost, note. Similar column names are recognised; missing ones are skipped.",
    "02 — Verdict",
    "Does this log hold to the end?",
    "Each of the eight signals looks at a different place. Vehicle and day: can the trip be fixed by number, date and driver? Dispatch and approval: are the trip number and the approval on file? Running time: do departure and arrival run forwards, and could the car cover that distance in that time? Distance and odometer: does the closing reading minus the opening reading equal the distance written? Fuel: do litres and cost come in pairs, and is the vehicle's economy within a sane range? Purpose: are there a purpose and a destination, and is the purpose not a private one? Month close: is there a closing date, and is it inside the 5th of the following month? Repair and incident: are the incident and the repair on the log? Each signal loses points in proportion to the rows it catches, and a signal with no applicable row keeps its full marks.",
    "Log score",
    "High",
    "Medium",
    "Low",
    "Eight signals",
    "What was found",
    "Severity filter",
    "All",
    "03 — By vehicle",
    "Which row to look at first",
    "One bar is one trip, and its length is how much vehicle, day, dispatch, time, distance, purpose, close and repair that row carries. A low row is one whose distance and close cannot yet be confirmed. The bars below are the distance written on each row, and a red bar is one that disagrees with the odometer — the figure in brackets is what the odometer computes.",
    "Row completeness",
    "90 and above",
    "75–90",
    "Below 75",
    "Run rows",
    "Vehicles",
    "Total distance",
    "Distance — written value against the odometer",
    "Match",
    "Gap (value beside = odometer difference)",
    "Vehicle, day, verdict",
    "Issue filter",
    "Distance",
    "Time",
    "Purpose",
    "Close",
    "Driver",
    "Odometer",
    "04 — To do",
    "Three things to change now",
    "Start with the signal that lost the most. For a row whose distance disagrees, copy the opening and closing readings again from the odometer photo or the vehicle terminal — their difference is the distance. For a row with no closing date, write the day the month was closed, and add the reason where it passed the 5th of the following month. For a row with an incident and no repair date, add the repair book's intake date and cost. After fixing, run the same log again and note how the score and the finding count moved.",
    "Check list",
    "05 — Report",
    "Put the conditions beside the numbers",
    "How many rows out of how many, and against which vehicles and which closing deadline. This report does not find that any trip was lawful or personal, holds no one responsible, and does not replace an audit or a disciplinary action. It only lists what to look at again before the close.",
    "Copy text",
    "Save Markdown",
    "Save TXT",
    "Save JSON",
    "Save CSV",
    "Print · PDF",
    "06 — Rules",
    "What is counted, and what is not",
    "The driver writes the log that day",
    "Article 10 of the Official Vehicle Management Regulation forbids using a vehicle for private purposes without a justifiable reason and requires official vehicles to be marked. The run-log form in agency rules records the date, unit, vehicle number, managing driver, user, purpose, destination, waypoints, running time, distance and readings, fuel, and approval. This tool looks at whether those cells are empty, and whether the purpose carries a word that points to private use.",
    "Distance is checked against the odometer",
    "The distance should equal the closing reading minus the opening reading, and for the same vehicle the next row's opening reading should join the previous row's closing reading. An average above 110 km/h, a single trip over 12 hours, and departure and arrival that run backwards are places to look again. Fuel is written only on the day it was drawn, so economy is read from the vehicle's total distance and total fuel rather than row by row.",
    "Closed every month, published every year",
    "Agency rules have the fleet office close the vehicle register and the run log every month, and the closing day differs by agency. This tool takes the 5th of the following month as the default, and an agency that sets another day prevails. Article 11 of the same regulation requires the number of vehicles and how they were used to be reported by 31 January each year and published on the website, so the tool also serves a whole year's log before the year-end accounts.",
    "A low score means “this log cannot show that the trips, distances and closes line up”. It is not a judgment on whether a trip took place, whether it was private, or on anyone's responsibility, and does not replace an audit or a disciplinary action. Where an institution sets another form or closing day by rule or guidance, that prevails. This page is not an audit or a staff appraisal.",
    "A static page that compares the vehicle and day, dispatch and approval, running time, distance and odometer, fuel, purpose, month close and repair of an official vehicle run log against eight signals and points, row by row, to distances that disagree with the odometer and months left unclosed. The log is neither stored nor sent anywhere.",
    "Footer links",
    "GitHub repository",
    "Guide",
    "MIT licence",
    "Made by",
    "© 2026 Song Chang-gi · MIT License · no personal data",
    "Version",
    "· zero external CDN · static page",
]


def main() -> int:
    nodes = json.loads((ROOT / "data" / "_nodes.json").read_text(encoding="utf-8"))
    if len(nodes) != len(TR):
        print(f"노드 {len(nodes)}개 · 번역 {len(TR)}개 — 개수가 다릅니다")
        for i in range(max(len(nodes), len(TR))):
            a = nodes[i] if i < len(nodes) else "(없음)"
            b = TR[i] if i < len(TR) else "(없음)"
            print(f"  {i + 1}: {a[:40]}  ||  {b[:40]}")
        return 1
    pairs = dict(zip(nodes, TR))
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    body = json.dumps(pairs, ensure_ascii=False, indent=0)
    runtime_src = RUNTIME.read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
