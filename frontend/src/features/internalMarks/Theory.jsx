import { useState } from "react";
import { getNum, validateAll } from "../../utils/marksUtils";

import Field from "./MarksField";

// ── 1st Year Theory ──────────────────────────────────────────────────────────
// Attendance 2→2, MST1 20→10, MST2 20→10, ExtTheory 60→50 (optional),
// Assignment 12→12, Surprise/Quiz 12→6, Case Study 20→10. Total w/o ET=50, with=100.
function TheoryFirstYear() {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setResult(null); };

  const calculate = () => {
    const g = (k, max) => getNum(data[k], max);
    const etProvided = data.t1_exttheory !== "" && data.t1_exttheory !== undefined;
    const et = Number(data.t1_exttheory || 0);
    const total =
      g("t1_attendance",  2)  / 2  * 2  +
      g("t1_mst1",       20)  / 20 * 10 +
      g("t1_mst2",       20)  / 20 * 10 +
      g("t1_assignment", 12)  / 12 * 12 +
      g("t1_surprise",   12)  / 12 * 6  +
      g("t1_casestudy",  20)  / 20 * 10 +
      (etProvided ? et / 60 * 50 : 0);
    const max = etProvided ? 100 : 50;
    setResult({ total, max, pct: (total / max) * 100 });
  };

  const fields = [
    ["t1_attendance",  "Attendance Marks",          2],
    ["t1_mst1",        "Mid-Semester Test-1",       20],
    ["t1_mst2",        "Mid-Semester Test-2",       20],
    ["t1_assignment",  "Assignment",                12],
    ["t1_surprise",    "Surprise Test / Quiz",      12],
    ["t1_casestudy",   "Case Study / Course Project",20],
    ["t1_exttheory",   "External Theory",           60],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Theory Subject</h2>
        {fields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
        <p className="marks-hint">External Theory is optional — leave blank for internal-only result.</p>
      </div>

      <div className="internal-calc-section marks-summary" aria-live="polite">
        <h2>Your result</h2>
        {result ? (
          <div>
            <div className="marks-row">
              <span className="marks-detail">Obtained</span>
              <span>{result.total.toFixed(2)} / {result.max}</span>
            </div>
            <div className="marks-row">
              <span className="marks-detail">Percentage</span>
              <span className="marks-highlight">{result.pct.toFixed(2)}%</span>
            </div>
            <div className="marks-progress">
              <div style={{ width: `${result.pct}%` }} />
            </div>
          </div>
        ) : (
          <p className="marks-empty">Enter your scores and select Calculate to see your total and percentage.</p>
        )}
      </div>

      <div className="internal-actions">
        <button className="marks-reset" onClick={reset}>Reset</button>
        <button className="marks-calculate" onClick={calculate}>Calculate marks</button>
      </div>
    </div>
  );
}

// ── Senior Theory (2nd/3rd/4th Year) — unchanged logic ──────────────────────
// Assignment 10→10, MST1 20→10, MST2 20→10, Surprise 12→4, Quiz 4→4,
// Attendance 2→2, EndWritten 60→60 (optional). Total w/o ESW=40, with=100.
function TheorySenior() {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setResult(null); };

  const calculate = () => {
    const g = (k, max) => getNum(data[k], max);
    const endProvided = data.t_endwritten !== "" && data.t_endwritten !== undefined;
    const end = Number(data.t_endwritten || 0);
    const total =
      g("t_mst1",       20) / 20 * 10 +
      g("t_mst2",       20) / 20 * 10 +
      g("t_assignment", 10) / 10 * 10 +
      g("t_quiz",        4) / 4  * 4  +
      g("t_surprise",   12) / 12 * 4  +
      g("t_attendance",  2) / 2  * 2  +
      (endProvided ? end / 60 * 60 : 0);
    const max = endProvided ? 100 : 40;
    setResult({ total, max, pct: (total / max) * 100 });
  };

  const fields = [
    ["t_attendance",  "Attendance",        2],
    ["t_assignment",  "Assignment",       10],
    ["t_mst1",        "MST 1",            20],
    ["t_mst2",        "MST 2",            20],
    ["t_surprise",    "Surprise Test",    12],
    ["t_quiz",        "Quiz",              4],
    ["t_endwritten",  "End Sem Written",  60],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Theory Subject</h2>
        {fields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
      </div>

      <div className="internal-calc-section marks-summary" aria-live="polite">
        <h2>Your result</h2>
        {result ? (
          <div>
            <div className="marks-row">
              <span className="marks-detail">Obtained</span>
              <span>{result.total.toFixed(2)} / {result.max}</span>
            </div>
            <div className="marks-row">
              <span className="marks-detail">Percentage</span>
              <span className="marks-highlight">{result.pct.toFixed(2)}%</span>
            </div>
            <div className="marks-progress">
              <div style={{ width: `${result.pct}%` }} />
            </div>
          </div>
        ) : (
          <p className="marks-empty">Enter your scores and select Calculate to see your total and percentage.</p>
        )}
      </div>

      <div className="internal-actions">
        <button className="marks-reset" onClick={reset}>Reset</button>
        <button className="marks-calculate" onClick={calculate}>Calculate marks</button>
      </div>
    </div>
  );
}

// ── 3rd Year Theory (CSE) ──────────────────────────────────────────────────────
// External Theory           60 → 60
// Assignment/PBL            10 → 10
// Attendance Marks          2  → 2
// Mid-Semester Test-1        20 → 10
// Quiz                       4  → 4
// Surprise Test             12 → 4
// Mid-Semester Test-2        20 → 10
// Total: 100 weighted marks
function TheoryThirdYearCSE({ program, year }) {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const limits = {
    thy_exttheory:60, thy_assignment:10, thy_attendance:2, thy_mst1:20,
    thy_quiz:4, thy_surprise:12, thy_mst2:20,
  };

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setResult(null); };

  const calculate = () => {
    const { ok } = validateAll(data, limits);
    if (!ok) return;

    const g = (k, max) => getNum(data[k], max);
    const externalProvided = data.thy_exttheory !== "" && data.thy_exttheory !== undefined;
    const components = [
      { label: "Assignment / PBL", score: g("thy_assignment", 10) / 10 * 10, max: 10 },
      { label: "Attendance", score: g("thy_attendance", 2) / 2 * 2, max: 2 },
      { label: "MST-1", score: g("thy_mst1", 20) / 20 * 10, max: 10 },
      { label: "Quiz", score: g("thy_quiz", 4), max: 4 },
      { label: "Surprise Test", score: g("thy_surprise", 12) / 12 * 4, max: 4 },
      { label: "MST-2", score: g("thy_mst2", 20) / 20 * 10, max: 10 },
    ];
    if (externalProvided) {
      components.unshift({ label: "External Theory", score: g("thy_exttheory", 60), max: 60 });
    }
    const total = components.reduce((sum, component) => sum + component.score, 0);
    const totalMax = components.reduce((sum, component) => sum + component.max, 0);

    setResult({ total, max: totalMax, pct: (total / totalMax) * 100, components });
  };

  const fields = [
    ["thy_attendance", "Attendance Marks", 2],
    ["thy_assignment", "Assignment / PBL", 10],
    ["thy_mst1", "Mid-Semester Test-1", 20],
    ["thy_mst2", "Mid-Semester Test-2", 20],
    ["thy_quiz", "Quiz", 4],
    ["thy_surprise", "Surprise Test", 12],
    ["thy_exttheory", "External Theory (optional)", 60],
  ];
  const courseLabel = program === "ait"
    ? year === "3-aiml" ? "3rd Year AIT (AIML)" : "3rd Year AIT (Data Science)"
    : "3rd Year CSE";

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Theory Subject ({courseLabel})</h2>
        {fields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
        <p className="marks-hint">External Theory is optional. Leave it blank until marks are available.</p>
      </div>

      <div className="internal-calc-section marks-summary" aria-live="polite">
        <h2>Your result</h2>
        {result ? (
          <div>
            {result.components.map((component) => (
              <div key={component.label} className="marks-row">
                <span className="marks-detail">{component.label} ({component.max})</span>
                <span>{component.score.toFixed(2)} / {component.max}</span>
              </div>
            ))}
            <div className="marks-row">
              <span className="marks-highlight">Final</span>
              <span className="marks-highlight">{result.total.toFixed(2)} / {result.max}</span>
            </div>
            <div className="marks-row">
              <span className="marks-detail">Percentage</span>
              <span className="marks-highlight">{result.pct.toFixed(2)}%</span>
            </div>
            <div className="marks-progress">
              <div style={{ width: `${result.pct}%` }} />
            </div>
          </div>
        ) : (
          <p className="marks-empty">Enter your scores and select Calculate to see your total and percentage.</p>
        )}
      </div>

      <div className="internal-actions">
        <button className="marks-reset" onClick={reset}>Reset</button>
        <button className="marks-calculate" onClick={calculate}>Calculate marks</button>
      </div>
    </div>
  );
}

export default function Theory({ year, program }) {
  // General CSE and AIT share the documented third-year assessment model.
  if (year === "3" || year === "3-ds" || year === "3-aiml") {
    return <TheoryThirdYearCSE program={program} year={year} />;
  }
  // For other years/programs, use the original logic
  return year === "1" ? <TheoryFirstYear /> : <TheorySenior />;
}
