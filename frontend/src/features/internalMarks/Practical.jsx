import { useState } from "react";
import { getNum, validateAll } from "../../utils/marksUtils";

import Field from "./MarksField";

// ── 1st Year Practical ────────────────────────────────────────────────────────
// ExternalViva 40→40 (optional), PA1 30→15, PA2 30→15, PA3/Project 30→15,
// Practical MST 30→15. Total w/o viva = 60, with = 100.
function PracticalFirstYear() {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setResult(null); };

  const calculate = () => {
    const g = (k, max) => getNum(data[k], max);
    const vivaProvided = data.p1_viva !== "" && data.p1_viva !== undefined;
    const viva = Number(data.p1_viva || 0);
    const total =
      g("p1_pa1",  30) / 30 * 15 +
      g("p1_pa2",  30) / 30 * 15 +
      g("p1_pa3",  30) / 30 * 15 +
      g("p1_pmst", 30) / 30 * 15 +
      (vivaProvided ? viva / 40 * 40 : 0);
    const max = vivaProvided ? 100 : 60;
    setResult({ total, max, pct: (total / max) * 100 });
  };

  const fields = [
    ["p1_pa1",  "Practical Assessment 1",             30],
    ["p1_pa2",  "Practical Assessment 2",             30],
    ["p1_pa3",  "Practical Assessment 3 / Project",   30],
    ["p1_pmst", "Practical MST",                      30],
    ["p1_viva", "External Viva / Voce",               40],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Practical Subject</h2>
        {fields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
        <p className="marks-hint">External Viva is optional — leave blank for internal-only result.</p>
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

// ── Senior Practical (2nd/3rd/4th Year) — unchanged logic ────────────────────
function PracticalSenior() {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const handle = (k, v) => {
    setResult(null);
    setData(p => ({ ...p, [k]: v }));
  };
  const reset  = () => { setData({}); setResult(null); };

  const calculate = () => {
    const g = (k, max) => getNum(data[k], max);
    const endProvided = data.pr_endpractical !== "" && data.pr_endpractical !== undefined;
    const end = Number(data.pr_endpractical || 0);
    const total =
      g("pr_ws1",        30) / 30 * 10 +
      g("pr_ws2",        30) / 30 * 10 +
      g("pr_ws3",        30) / 30 * 10 +
      g("pr_ws4",        30) / 30 * 10 +
      g("pr_classperf",  10) / 10 * 5  +
      g("pr_miniproject", 5) / 5  * 5  +
      g("pr_industry",   10) / 10 * 10 +
      (endProvided ? end / 40 * 40 : 0);
    const max = endProvided ? 100 : 60;
    setResult({ total, max, pct: (total / max) * 100 });
  };

  const fields = [
    ["pr_ws1",         "Experiment 1",                  30],
    ["pr_ws2",         "Experiment 2",                  30],
    ["pr_ws3",         "Experiment 3",                  30],
    ["pr_ws4",         "Experiment 4",                  30],
    ["pr_classperf",   "Class Performance",             10],
    ["pr_miniproject", "Course Project",                 5],
    ["pr_industry",    "Industry Aligned Assessment",   10],
    ["pr_endpractical","End Sem Practical",             40],
  ];

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Practical Subject</h2>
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

// ── 3rd Year Practical (CSE) ────────────────────────────────────────────────────
// External Viva/Voce          40 → 40
// Experiment-1                30 → 4.5
// Experiment-2                30 → 4.5
// Experiment-3                30 → 4.5
// Experiment-3                30 → 4.5
// Experiment-4                30 → 4.5
// Experiment-5                30 → 4.5
// Experiment-6                30 → 4.5
// Experiment-7                30 → 4.5
// Experiment-8                30 → 4.5
// Experiment-9                30 → 4.5
// Experiment-10               30 → 4.5
// Mid-Term Test               15 → 15
// Total: 100 weighted marks
function PracticalThirdYearCSE({ program, year }) {
  const [data, setData] = useState({});
  const [result, setResult] = useState(null);

  const limits = {
    prc_viva:40,
    prc_exp1:30, prc_exp2:30, prc_exp3:30, prc_exp4:30,
    prc_exp5:30, prc_exp6:30, prc_exp7:30, prc_exp8:30,
    prc_exp9:30, prc_exp10:30,
    prc_midterm:15,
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

    const vivaProvided = data.prc_viva !== "" && data.prc_viva !== undefined;
    // EST Practical is the scheme's External Viva / Voce component (optional).
    const viva = vivaProvided ? g("prc_viva", 40) : 0;

    // 10 Experiments: each 30 max → 4.5 weighted
    const exp1  = g("prc_exp1", 30) / 30 * 4.5;
    const exp2  = g("prc_exp2", 30) / 30 * 4.5;
    const exp3  = g("prc_exp3", 30) / 30 * 4.5;
    const exp4  = g("prc_exp4", 30) / 30 * 4.5;
    const exp5  = g("prc_exp5", 30) / 30 * 4.5;
    const exp6  = g("prc_exp6", 30) / 30 * 4.5;
    const exp7  = g("prc_exp7", 30) / 30 * 4.5;
    const exp8  = g("prc_exp8", 30) / 30 * 4.5;
    const exp9  = g("prc_exp9", 30) / 30 * 4.5;
    const exp10 = g("prc_exp10", 30) / 30 * 4.5;

    // Mid-Term Test: 15 max → 15 weighted
    const midterm = g("prc_midterm", 15) / 15 * 15;

    const experiments = exp1 + exp2 + exp3 + exp4 + exp5 + exp6 + exp7 + exp8 + exp9 + exp10;
    const total = viva + experiments + midterm;
    const totalMax = 60 + (vivaProvided ? 40 : 0);

    setResult({ total, max: totalMax, pct: (total / totalMax) * 100, viva, vivaProvided, experiments, midterm });
  };

  const fields = [
    ["prc_exp1", "Experiment-1", 30],
    ["prc_exp2", "Experiment-2", 30],
    ["prc_exp3", "Experiment-3", 30],
    ["prc_exp4", "Experiment-4", 30],
    ["prc_exp5", "Experiment-5", 30],
    ["prc_exp6", "Experiment-6", 30],
    ["prc_exp7", "Experiment-7", 30],
    ["prc_exp8", "Experiment-8", 30],
    ["prc_exp9", "Experiment-9", 30],
    ["prc_exp10", "Experiment-10", 30],
    ["prc_midterm", "Mid-Term Test", 15],
    ["prc_viva", "External Viva / Voce (optional)", 40],
  ];
  const courseLabel = program === "ait"
    ? year === "3-aiml" ? "3rd Year AIT (AIML)" : "3rd Year AIT (Data Science)"
    : "3rd Year CSE";

  return (
    <div className="internal-calc-grid">
      <div className="internal-calc-section">
        <h2>Practical Subject ({courseLabel})</h2>
        {fields.map(([key, label, max]) => (
          <Field key={key} id={key} label={label} max={max}
            value={data[key] ?? ""}
            onChange={(v) => handle(key, v)}
          />
        ))}
        <p className="marks-hint">External Viva / Voce (EST Practical) is optional. Blank optional marks are excluded from the available total.</p>
      </div>

      <div className="internal-calc-section marks-summary" aria-live="polite">
        <h2>Your result</h2>
        {result ? (
          <div>
            {result.vivaProvided && (
              <div className="marks-row">
                <span className="marks-detail">External Viva/Voce (40)</span>
                <span>{result.viva.toFixed(2)} / 40</span>
              </div>
            )}
            <div className="marks-row">
              <span className="marks-detail">Experiments 1-10 (4.5 each = 45)</span>
              <span>{result.experiments.toFixed(2)} / 45</span>
            </div>
            <div className="marks-row">
              <span className="marks-detail">Mid-Term Test (15)</span>
              <span>{result.midterm.toFixed(2)} / 15</span>
            </div>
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

export default function Practical({ year, program }) {
  // General CSE and AIT share the documented third-year assessment model.
  if (year === "3" || year === "3-ds" || year === "3-aiml") {
    return <PracticalThirdYearCSE program={program} year={year} />;
  }
  // For other years/programs, use the original logic
  return year === "1" ? <PracticalFirstYear /> : <PracticalSenior />;
}
