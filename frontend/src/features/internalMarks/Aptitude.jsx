import { useState } from "react";
import { getNum } from "../../utils/marksUtils";

import Field from "./MarksField";

function AptitudeFirstYear() {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setResult(null); };

  const calculate = () => {
    const g = (k, max) => getNum(data[k], max);
    const etProvided = data.a1_exttheory !== "" && data.a1_exttheory !== undefined;
    const et = Number(data.a1_exttheory || 0);
    const total =
      g("a1_attendance", 2)  / 2  * 2  +
      g("a1_mst1",      20)  / 20 * 10 +
      g("a1_quiz",       4)  / 4  * 4  +
      g("a1_mst2",      20)  / 20 * 10 +
      g("a1_assignment", 12) / 12 * 12 +
      g("a1_surprise",   12) / 12 * 12 +
      (etProvided ? et / 60 * 50 : 0);
    const max = etProvided ? 100 : 50;
    setResult({ total, max, pct: (total / max) * 100 });
  };

  const fields = [
    ["a1_attendance", "Attendance Marks",    2],
    ["a1_mst1",       "Mid-Semester Test-1", 20],
    ["a1_mst2",       "Mid-Semester Test-2", 20],
    ["a1_quiz",       "Quiz",                4],
    ["a1_assignment", "Assignment Marks",    12],
    ["a1_surprise",   "Surprise Test Marks", 12],
    ["a1_exttheory",  "External Theory",     60],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Aptitude Subject</h2>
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

function AptitudeSenior() {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setResult(null); };

  const calculate = () => {
    const g = (k, max) => getNum(data[k], max);
    const total =
      g("as_exttheory",  60) / 60 * 60 +
      g("as_assignment", 12) / 12 * 6  +
      g("as_attendance",  4) / 4  * 4  +
      g("as_mst1",       20) / 20 * 10 +
      g("as_surprise",   12) / 12 * 4  +
      g("as_mst2",       20) / 20 * 10 +
      g("as_quiz",        6) / 6  * 6;
    setResult({ total, max: 100, pct: total });
  };

  const fields = [
    ["as_attendance", "Attendance Marks",    4],
    ["as_assignment", "Assignment / PBL",   12],
    ["as_mst1",       "Mid-Semester Test-1",20],
    ["as_mst2",       "Mid-Semester Test-2",20],
    ["as_surprise",   "Surprise Test",      12],
    ["as_quiz",       "Quiz",                6],
    ["as_exttheory",  "External Theory",    60],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Aptitude Subject</h2>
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

export default function Aptitude({ year }) {
  // Second-year's scheme is the senior variant used for AIT third year as well.
  return year === "1" ? <AptitudeFirstYear /> : <AptitudeSenior />;
}
