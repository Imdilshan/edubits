import { useState } from "react";
import { getNum, validateAll } from "../../utils/marksUtils";

import Field from "./MarksField";

// ── 1st Year Hybrid ───────────────────────────────────────────────────────────
// PracticalEvals 40→20, Attendance 2→2, MST1 20→5, MST2 20→5,
// PA1 30→7.5, PA2 30→7.5, PA3/Project 30→7.5, CaseStudy 20→5,
// PracticalMidTerm 30→7.5, SurpriseOrQuiz 12→3, Assignment 12→5,
// EndTermTheory 60→25 (optional). Total w/o ET=75, with=100.
function HybridFirstYear() {
  const [data, setData]     = useState({});
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const limits = {
    h1_praceval:40, h1_attendance:2, h1_mst1:20, h1_mst2:20,
    h1_pa1:30, h1_pa2:30, h1_pa3:30, h1_casestudy:20,
    h1_pmidterm:30, h1_surprise:12, h1_assignment:12, h1_endtheory:60,
  };

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setErrors({}); setResult(null); };

  const calculate = () => {
    const { ok, errors } = validateAll(data, limits);
    setErrors(errors);
    if (!ok) return;

    const g = (k, max) => getNum(data[k], max);
    const etProvided = data.h1_endtheory !== "" && data.h1_endtheory !== undefined;
    const et = Number(data.h1_endtheory || 0);

    const internal =
      g("h1_praceval",   40) / 40 * 20 +
      g("h1_attendance",  2) / 2  * 2  +
      g("h1_mst1",       20) / 20 * 5  +
      g("h1_mst2",       20) / 20 * 5  +
      g("h1_pa1",        30) / 30 * 7.5 +
      g("h1_pa2",        30) / 30 * 7.5 +
      g("h1_pa3",        30) / 30 * 7.5 +
      g("h1_casestudy",  20) / 20 * 5  +
      g("h1_pmidterm",   30) / 30 * 7.5 +
      g("h1_surprise",   12) / 12 * 3  +
      g("h1_assignment", 12) / 12 * 5;
    const internalMax = 75;

    const external = etProvided ? et / 60 * 25 : 0;
    const externalMax = etProvided ? 25 : 0;

    const total    = internal + external;
    const totalMax = internalMax + externalMax;

    setResult({
      internal, internalMax, internalPct: (internal / internalMax) * 100,
      external, externalMax,
      total, totalMax, pct: (total / totalMax) * 100,
    });
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const leftFields = [
    ["h1_attendance", "Attendance Marks",                 2],
    ["h1_mst1",       "MST-1 Hybrid",                   20],
    ["h1_mst2",       "MST-2 Hybrid",                   20],
    ["h1_surprise",   "Surprise Test or Quiz",           12],
    ["h1_assignment", "Assignment Mark",                 12],
    ["h1_endtheory",  "End Term Theory Exam",            60],
  ];

  const rightFields = [
    ["h1_pa1",        "Practical Assessment-1",          30],
    ["h1_pa2",        "Practical Assessment-2",          30],
    ["h1_pa3",        "Practical Assessment-3 / Project",30],
    ["h1_pmidterm",   "Practical Mid Term",              30],
    ["h1_casestudy",  "Case Study / Course Project",     20],
    ["h1_praceval",   "Practical Evaluations",           40],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Theory Components</h2>
        {leftFields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
        <p className="marks-hint">End Term Theory is optional — leave blank for internal-only result.</p>
      </div>

      <div className="internal-calc-section">
        <h2>Practical Components</h2>
        {rightFields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
      </div>

      {result && (
        <div className="marks-summary" role="status">
          <div className="marks-row">
            <span className="marks-detail">Internal (75)</span>
            <span>{result.internal.toFixed(2)} / {result.internalMax} ({result.internalPct.toFixed(1)}%)</span>
          </div>
          {result.externalMax > 0 && (
            <div className="marks-row">
              <span className="marks-detail">External Theory (25)</span>
              <span>{result.external.toFixed(2)} / {result.externalMax}</span>
            </div>
          )}
          <div className="marks-row">
            <span className="marks-highlight">Final</span>
            <span className="marks-highlight">{result.total.toFixed(2)} / {result.totalMax}</span>
          </div>
          <div className="marks-row">
            <span className="marks-highlight">Final %</span>
            <span className="marks-highlight">{result.pct.toFixed(2)}%</span>
          </div>
          <div className="marks-progress">
            <div style={{ width: `${result.pct}%` }} />
          </div>
        </div>
      )}

      <div className="internal-actions">
        <button className="marks-reset" onClick={reset}>Reset</button>
        <button
          className="marks-calculate"
         onClick={calculate}
          disabled={hasErrors}
        >
          Calculate marks
        </button>
      </div>
    </div>
  );
}

// ── Senior Hybrid (2nd/3rd/4th Year) — unchanged logic ───────────────────────
function HybridSenior() {
  const [data, setData]     = useState({});
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const limits = {
    hy_assignment:10, hy_mst1:20, hy_mst2:20, hy_surprise:12,
    hy_quiz:4, hy_classperf:10, hy_attendance:2, hy_endwritten:60,
    hy_ws1:30, hy_ws2:30, hy_ws3:30, hy_ws4:30,
    hy_miniproject:5, hy_industry:10, hy_endpractical:40,
  };

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setErrors({}); setResult(null); };

  const calculate = () => {
    const { ok, errors } = validateAll(data, limits);
    setErrors(errors);
    if (!ok) return;

    const g = (k, max) => getNum(data[k], max);
    const ewProvided = data.hy_endwritten  !== "" && data.hy_endwritten  !== undefined;
    const epProvided = data.hy_endpractical !== "" && data.hy_endpractical !== undefined;
    const ew = Number(data.hy_endwritten   || 0);
    const ep = Number(data.hy_endpractical || 0);

    const theory =
      g("hy_mst1",      20) / 20 * 5 + g("hy_mst2",     20) / 20 * 5 +
      g("hy_classperf", 10) / 10 * 5 + g("hy_assignment",10) / 10 * 2 +
      g("hy_quiz",       4) / 4  * 2 + g("hy_surprise",  12) / 12 * 2 +
      g("hy_attendance", 2) / 2  * 2 + (ewProvided ? ew / 60 * 30 : 0);
    const theoryMax = ewProvided ? 53 : 23;

    const practical =
      g("hy_ws1", 30) / 30 * 5 + g("hy_ws2",30) / 30 * 5 +
      g("hy_ws3", 30) / 30 * 5 + g("hy_ws4",30) / 30 * 5 +
      g("hy_miniproject", 5) / 5 * 2 + g("hy_industry",10) / 10 * 5 +
      (epProvided ? ep / 40 * 20 : 0);
    const practicalMax = epProvided ? 47 : 27;

    const total    = theory + practical;
    const totalMax = theoryMax + practicalMax;

    setResult({
      theory, theoryMax, theoryPct: (theory / theoryMax) * 100,
      practical, practicalMax, practicalPct: (practical / practicalMax) * 100,
      total, totalMax, pct: (total / totalMax) * 100,
    });
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const theoryFields = [
    ["hy_attendance", "Attendance",            2],
    ["hy_assignment", "Assignment",           10],
    ["hy_mst1",       "MST 1",               20],
    ["hy_mst2",       "MST 2",               20],
    ["hy_surprise",   "Surprise Test",        12],
    ["hy_quiz",       "Quiz",                  4],
    ["hy_classperf",  "Class Performance",    10],
    ["hy_endwritten", "End Sem Written",      60],
  ];

  const practicalFields = [
    ["hy_ws1",         "Experiment 1",                  30],
    ["hy_ws2",         "Experiment 2",                  30],
    ["hy_ws3",         "Experiment 3",                  30],
    ["hy_ws4",         "Experiment 4",                  30],
    ["hy_miniproject", "Course Project",                 5],
    ["hy_industry",    "Industry Aligned Assessment",   10],
    ["hy_endpractical","End Sem Practical",             40],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Theory Component</h2>
        {theoryFields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
      </div>

      <div className="internal-calc-section">
        <h2>Practical Component</h2>
        {practicalFields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
      </div>

      {result && (
        <div className="marks-summary" role="status">
          <div className="marks-row">
            <span className="marks-detail">Theory</span>
            <span>{result.theory.toFixed(2)} / {result.theoryMax} ({result.theoryPct.toFixed(1)}%)</span>
          </div>
          <div className="marks-row">
            <span className="marks-detail">Practical</span>
            <span>{result.practical.toFixed(2)} / {result.practicalMax} ({result.practicalPct.toFixed(1)}%)</span>
          </div>
          <div className="marks-row">
            <span className="marks-highlight">Final</span>
            <span className="marks-highlight">{result.total.toFixed(2)} / {result.totalMax}</span>
          </div>
          <div className="marks-row">
            <span className="marks-highlight">Final %</span>
            <span className="marks-highlight">{result.pct.toFixed(2)}%</span>
          </div>
          <div className="marks-progress">
            <div style={{ width: `${result.pct}%` }} />
          </div>
        </div>
      )}

      <div className="internal-actions">
        <button className="marks-reset" onClick={reset}>Reset</button>
        <button
          className="marks-calculate"
         onClick={calculate}
          disabled={hasErrors}
        >
          Calculate marks
        </button>
      </div>
    </div>
  );
}


// ── 3rd Year Hybrid (CSE) ─────────────────────────────────────────────────────────
// Practical Evaluations          40 → 20
// End Term Hybrid Theory         60 → 30
// Attendance Marks               2  → 2
// Surprise Test                  12 → 4
// Practical MST                  10 → 4
// 10 Practical Worksheet/Projects (each 30 → 2) = 20 total
// Quiz                           4  → 4
// Assignment/PBL                 10 → 6
// MST-1 Hybrid                   20 → 5
// MST-2 Hybrid                   20 → 5
// Total: 100 weighted marks (70 internal + 30 optional End Term)
function HybridThirdYearCSE() {
  const [data, setData]     = useState({});
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const limits = {
    hyb_praceval:40, hyb_endtheory:60, hyb_attendance:2, hyb_surprise:12,
    hyb_pmst:10,
    hyb_ws1:30, hyb_ws2:30, hyb_ws3:30, hyb_ws4:30,
    hyb_ws5:30, hyb_ws6:30, hyb_ws7:30, hyb_ws8:30,
    hyb_ws9:30, hyb_ws10:30,
    hyb_quiz:4, hyb_assignment:10,
    hyb_mst1:20, hyb_mst2:20,
  };

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setErrors({}); setResult(null); };

  const calculate = () => {
    const { ok, errors } = validateAll(data, limits);
    setErrors(errors);
    if (!ok) return;

    const g = (k, max) => getNum(data[k], max);
    const evalProvided = data.hyb_praceval !== "" && data.hyb_praceval !== undefined;
    const endtheoryProvided = data.hyb_endtheory !== "" && data.hyb_endtheory !== undefined;
    const practicalEvaluations = evalProvided ? g("hyb_praceval", 40) / 40 * 20 : 0;
    const endtheory = endtheoryProvided ? g("hyb_endtheory", 60) / 60 * 30 : 0;

    // The remaining non-optional components add up to 50 weighted marks.
    const internal = (
      g("hyb_attendance", 2) / 2 * 2 +
      g("hyb_mst1", 20) / 20 * 5 +
      g("hyb_mst2", 20) / 20 * 5 +
      g("hyb_assignment", 10) / 10 * 6 +
      g("hyb_ws1", 30) / 30 * 2 +
      g("hyb_ws2", 30) / 30 * 2 +
      g("hyb_ws3", 30) / 30 * 2 +
      g("hyb_ws4", 30) / 30 * 2 +
      g("hyb_ws5", 30) / 30 * 2 +
      g("hyb_ws6", 30) / 30 * 2 +
      g("hyb_ws7", 30) / 30 * 2 +
      g("hyb_ws8", 30) / 30 * 2 +
      g("hyb_ws9", 30) / 30 * 2 +
      g("hyb_ws10", 30) / 30 * 2 +
      g("hyb_surprise", 12) / 12 * 4 +
      g("hyb_pmst", 10) / 10 * 4 +
      g("hyb_quiz", 4) / 4 * 4
    );

    const internalMax = 50 + (evalProvided ? 20 : 0);
    const total = internal + practicalEvaluations + endtheory;
    const totalMax = internalMax + (endtheoryProvided ? 30 : 0);

    setResult({
      internal: internal + practicalEvaluations, internalMax,
      internalPct: ((internal + practicalEvaluations) / internalMax) * 100,
      endtheory, endtheoryMax: endtheoryProvided ? 30 : 0,
      total, totalMax, pct: (total / totalMax) * 100,
    });
  };

  const _hasErrors = Object.values(errors).some(Boolean);

  const theoryFields = [
    ["hyb_attendance", "Attendance Marks",                 2],
    ["hyb_mst1",       "MST-1 Hybrid",                   20],
    ["hyb_mst2",       "MST-2 Hybrid",                   20],
    ["hyb_assignment", "Assignment / PBL",               10],
    ["hyb_surprise",   "Surprise Test",                   12],
    ["hyb_quiz",       "Quiz",                             4],
    ["hyb_endtheory",  "End Term Hybrid Theory (optional)",60],
  ];

  const worksheetFields = [
    ["hyb_ws1",  "Worksheet/Project 1",  30],
    ["hyb_ws2",  "Worksheet/Project 2",  30],
    ["hyb_ws3",  "Worksheet/Project 3",  30],
    ["hyb_ws4",  "Worksheet/Project 4",  30],
    ["hyb_ws5",  "Worksheet/Project 5",  30],
    ["hyb_ws6",  "Worksheet/Project 6",  30],
    ["hyb_ws7",  "Worksheet/Project 7",  30],
    ["hyb_ws8",  "Worksheet/Project 8",  30],
    ["hyb_ws9",  "Worksheet/Project 9",  30],
    ["hyb_ws10", "Worksheet/Project 10", 30],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Theory &amp; Course Assessments</h2>
        {theoryFields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
        <p className="marks-hint">End Term Hybrid Theory is optional. Leave it blank until marks are available.</p>
      </div>

      <div className="internal-calc-section">
        <h2>Practical Evaluations &amp; Worksheets</h2>
        <div className="internal-hybrid-worksheet-grid">
          {worksheetFields.map(([key, label, max]) => (
            <div className="internal-hybrid-worksheet-item" key={key}>
              <Field id={key} label={label} max={max}
                value={data[key] ?? ""}
                onChange={(v) => handle(key, v)}
              />
            </div>
          ))}
        </div>
        <Field
          id="hyb_pmst"
          label="Practical MST"
          max={10}
          value={data.hyb_pmst ?? ""}
          onChange={(v) => handle("hyb_pmst", v)}
        />
        <Field
          id="hyb_praceval"
          label="Practical Evaluations (optional)"
          max={40}
          value={data.hyb_praceval ?? ""}
          onChange={(v) => handle("hyb_praceval", v)}
        />
        <p className="marks-hint">Practical Evaluations are optional. Blank optional marks are excluded from the available total.</p>
      </div>

      {result && (
        <div className="marks-summary" role="status">
          <div className="marks-row">
            <span className="marks-detail">Internal ({result.internalMax})</span>
            <span>{result.internal.toFixed(2)} / {result.internalMax} ({result.internalPct.toFixed(1)}%)</span>
          </div>
          {result.endtheoryMax > 0 && (
            <div className="marks-row">
              <span className="marks-detail">End Term Hybrid Theory (30)</span>
              <span>{result.endtheory.toFixed(2)} / {result.endtheoryMax}</span>
            </div>
          )}
          <div className="marks-row">
            <span className="marks-highlight">Final</span>
            <span className="marks-highlight">{result.total.toFixed(2)} / {result.totalMax}</span>
          </div>
          <div className="marks-row">
            <span className="marks-highlight">Final %</span>
            <span className="marks-highlight">{result.pct.toFixed(2)}%</span>
          </div>
          <div className="marks-progress">
            <div style={{ width: `${result.pct}%` }} />
          </div>
        </div>
      )}

      <div className="internal-actions">
        <button className="marks-reset" onClick={reset}>Reset</button>
        <button
          className="marks-calculate"
         onClick={calculate}
          disabled={_hasErrors}
        >
          Calculate marks
        </button>
      </div>
    </div>
  );
}

export default function Hybrid({ year }) {
  if (year === "3" || year === "3-ds" || year === "3-aiml") {
    return <HybridThirdYearCSE />;
  }
  return year === "1" ? <HybridFirstYear /> : <HybridSenior />;
}
