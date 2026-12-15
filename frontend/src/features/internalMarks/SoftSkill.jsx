import { useState } from "react";
import { getNum } from "../../utils/marksUtils";

import Field from "./MarksField";

// Soft Skill calculator used by 2nd- and 3rd-year programs.
// ExternalViva 40→40, WriteX 10→10, LIVEAssignment 30→30,
// Presentation 10→10, Attendance+LMS 4→4, Quiz 6→6. Total = 100.
export default function SoftSkill() {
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
      g("ss_viva",         40) / 40 * 40 +
      g("ss_writex",       10) / 10 * 10 +
      g("ss_liveassign",   30) / 30 * 30 +
      g("ss_presentation", 10) / 10 * 10 +
      g("ss_attendance",    4) / 4  * 4  +
      g("ss_quiz",          6) / 6  * 6;
    setResult({ total, max: 100, pct: total });
  };

  const fields = [
    ["ss_attendance",   "Attendance and Engagement (LMS)",    4],
    ["ss_writex",       "Write X (Soft Skills)",             10],
    ["ss_liveassign",   "LIVE Assignment (Soft Skills)",     30],
    ["ss_presentation", "Presentation (Soft Skills)",        10],
    ["ss_quiz",         "Quiz (Soft Skills)",                  6],
    ["ss_viva",         "External Viva / Voce",              40],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Soft Skill Subject</h2>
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
