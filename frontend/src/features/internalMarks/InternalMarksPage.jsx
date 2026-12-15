import { InternalMarksLogo } from "../../components/ToolLogos";
import { useId, useState } from "react";
import CalculatorSelect from "../../components/CalculatorSelect";
import Hybrid    from "./Hybrid";
import Theory    from "./Theory";
import Practical from "./Practical";
import Aptitude  from "./Aptitude";
import SoftSkill from "./SoftSkill";
import "./InternalMarksPage.css";

import { BookOpen, FlaskConical, Wrench, Brain, Users } from "lucide-react";

const PROGRAM_OPTIONS = [
  { key: "cse", label: "BE CSE (General)" },
  { key: "ait", label: "BE CSE (AIT)" },
];

const YEAR_OPTIONS = {
  cse: [
    { key: "1", label: "1st Year" },
    { key: "2", label: "2nd Year" },
    { key: "3", label: "3rd Year" },
    { key: "senior", label: "4th Year" },
  ],
  ait: [
    { key: "3-ds", label: "3rd Year (Data Science)" },
    { key: "3-aiml", label: "3rd Year (AIML)" },
  ],
};

const SUBJECTS = [
  { key: "hybrid", label: "Hybrid", icon: FlaskConical, calculator: Hybrid },
  { key: "theory", label: "Theory", icon: BookOpen, calculator: Theory },
  { key: "practical", label: "Practical", icon: Wrench, calculator: Practical },
  { key: "aptitude", label: "Aptitude", icon: Brain, calculator: Aptitude },
  { key: "softskill", label: "Soft Skill", icon: Users, calculator: SoftSkill },
];

const SUBJECT_EXAMPLES = {
  "1": {
    hybrid: ["Engineering Physics", "Logical Thinking & Problem Solving (LTPS)"],
    theory: ["Biology", "Mathematics"],
    practical: ["Python Programming", "Emerging and Disruptive Technology (EDT)"],
  },
  "2": {
    hybrid: ["Database Management System (DBMS)", "Design & Analysis of Algorithms (DAA)"],
    theory: ["Computer Organization & Architecture (COA)", "Operating System (OS)"],
    practical: ["Competitive Coding (CC)", "Full Stack Development (FSD)"],
  },
  "3": {
    hybrid: ["Project Based Learning in Java (PBLJ)"],
    theory: ["Computer Networks (CN)", "Probability & Statistics (P&S)"],
    practical: ["Competitive Coding (CC)", "Full Stack Development (FSD)"],
  },
  senior: {
    hybrid: ["Final Year Project", "Industry Capstone Project"],
    theory: ["Cloud Computing", "Information Security", "Professional Electives"],
    practical: ["Major Project", "Internship", "Project Demonstration"],
  },
};

function Choice({ label, options, value, onChange }) {
  const id = useId();
  return (
    <div className="marks-choice">
      <label htmlFor={id}>{label}</label>
      <CalculatorSelect
        inputId={id}
        instanceId={id}
        options={options}
        getOptionValue={option => option.key}
        value={options.find(option => option.key === value)}
        onChange={option => onChange(option.key)}
      />
    </div>
  );
}

export default function InternalMarksPage() {
  const [program, setProgram] = useState("cse");
  const [year, setYear] = useState("3");
  const [tab, setTab] = useState("hybrid");

  function switchYear(next) {
    setYear(next);
    setTab("hybrid");
  }

  const subjects = SUBJECTS.filter(({ key }) => {
    if (key === "softskill") return year !== "1" && year !== "senior";
    if (key === "aptitude") return year !== "senior";
    return true;
  });
  const { calculator: Calculator, label } = subjects.find(subject => subject.key === tab);
  const examples = SUBJECT_EXAMPLES[program === "ait" ? "3" : year]?.[tab];

  return (
    <main className="internal-container">
      <header className="marks-header">
        <InternalMarksLogo size={50} />
        <div>
          <h1>Internal Marks Calculator</h1>
          <p>Choose your subject type, then enter your marks for each assessment.</p>
        </div>
      </header>

      <div className="marks-options">
        <Choice label="Program" options={PROGRAM_OPTIONS} value={program}
          onChange={next => {
            setProgram(next);
            switchYear(YEAR_OPTIONS[next][0].key);
          }} />
        <Choice label={program === "ait" ? "Year & specialisation" : "Year"}
          options={YEAR_OPTIONS[program]} value={year} onChange={switchYear} />
      </div>
      <div className="marks-types" role="group" aria-label="Subject type">
        {subjects.map(({ key, label, icon: Icon }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>
            <Icon size={17} aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      {examples && <p className="marks-examples"><strong>{label} examples</strong> {examples.join(" · ")}</p>}
      <Calculator year={year} program={program} />
    </main>
  );
}
