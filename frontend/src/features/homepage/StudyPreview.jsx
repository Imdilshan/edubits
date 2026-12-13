import { useState } from "react";
import { ArrowRight, FileText, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { calculateSemester } from "../../utils/gpa";
import "./studyPreview.css";

export function Squirrel() {
  return <img className="zl-squirrel" src="/images/edubits-squirrel.svg" alt="" width="32" height="32" />;
}

const years = ["1st", "2nd", "3rd", "4th"];
const subjects = ["Engineering Physics", "DBMS", "Computer Networks", "Machine Learning"];

export function ResourceShowcase() {
  const [year, setYear] = useState(1);
  const [expanded, setExpanded] = useState(false);
  return <div className="zl-stage zl-product">
    <div className="zl-sheet">
      <div className="zl-sheet-top"><span><Squirrel /> Edubits</span>Interactive preview</div>
      <h2>Resources</h2>
      <div className="zl-years">
        {years.map((label, i) => <button key={label} aria-pressed={year === i} onClick={() => setYear(i)}>
          <img src={`/images/${label}.svg`} alt="" width="180" height="180" />
          {label} Year
        </button>)}
      </div>
      <button className="zl-example" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}><FileText size={20}/><span aria-live="polite">{subjects[year]} · Sample paper</span><ArrowRight size={18}/></button>
      {expanded && <div className="zl-answer" aria-live="polite">{[
        "Explain the principle of total internal reflection.",
        "Compare inner joins and left joins using an example.",
        "Describe how a router forwards an IP packet.",
        "Explain the difference between training and test data."
      ][year]}</div>}
    </div>
  </div>;
}

function Papers() {
  const [paper, setPaper] = useState(0);
  return <>
    <h3>DBMS · 2nd Year</h3>
    <div className="zl-options">
      {["MST 1", "MST 2", "End semester"].map((name,i) =>
        <button key={name} aria-pressed={paper === i} onClick={() => setPaper(i)}>{name}</button>)}
    </div>
    <p className="zl-answer" aria-live="polite">{[
      "Explain primary and foreign keys with an example.",
      "How does normalization reduce redundancy?",
      "Explain the ACID properties of a transaction."
    ][paper]}</p>
  </>;
}

function Quiz() {
  const [choice, choose] = useState(null);
  return <>
    <h3>Which data structure follows FIFO?</h3>
    <div className="zl-options">
      {["Stack", "Queue", "Heap"].map(name =>
        <button key={name} aria-pressed={choice === name} onClick={() => choose(name)}>{name}</button>)}
    </div>
    <p className="zl-answer" aria-live="polite">{!choice ? "Choose an answer to check it." :
      choice === "Queue" ? "Correct! The first item in is the first one out." : "Try again. Think of people waiting in line."}</p>
  </>;
}

function Calculator({ gpa }) {
  const initial = gpa ? [9, 8] : [16, 18];
  const [scores, setScores] = useState(initial);
  const result = gpa
    ? calculateSemester([{credit: 3, grade: scores[0]}, {credit: 2, grade: scores[1]}]).sgpa
    : (scores[0] + scores[1]) / 2;
  return <>
    <h3>{gpa ? "Semester GPA" : "Theory · MST contribution"}</h3>
    {scores.map((score,i) => <label key={i} className="zl-score">
      {gpa ? ["DBMS · 3 credits","Java · 2 credits"][i] : `MST ${i+1} / 20`}
      <select value={score} onChange={e => setScores(scores.map((v,j) => j === i ? Number(e.target.value) : v))}>
        {(gpa ? [10,9,8,7,6,5,4,0] : Array.from({length:21},(_,j) => 20-j)).map(n => <option key={n} value={n}>{gpa ? "GP " : ""}{n}</option>)}
      </select>
    </label>)}
    <div className="zl-answer"><output>{gpa ? "SGPA" : "Weighted marks"} <b>{result.toFixed(2)}{!gpa && " / 20"}</b></output>
      <button aria-label="Reset sample scores" onClick={() => setScores(initial)}><RotateCcw size={17}/></button>
    </div>
  </>;
}

export function StudyPreview({ feature }) {
  return <div className="zl-stage">
    <div className="zl-sheet" key={feature.id}>
      <div className="zl-sheet-top"><span><Squirrel /> {feature.eyebrow}</span>Sample</div>
      {feature.id === "resources" ? <Papers/> : feature.id === "quizzes" ? <Quiz/> : <Calculator gpa={feature.id === "sgpa"}/>}
      <Link className="zl-open" to={feature.href}>Open {feature.eyebrow} <ArrowRight size={16}/></Link>
    </div>
  </div>;
}
