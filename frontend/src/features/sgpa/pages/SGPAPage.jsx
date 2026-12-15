import { GpaLogo } from "../../../components/ToolLogos";
import { useState, useEffect } from "react";
import { Calculator, TrendingUp } from "lucide-react";
import SGPA from "../SGPA";
import CGPA from "../../cgpa/CGPA";
import "./Sgpapage.css";

export default function SGPAPage() {
  const [activeTool, setActiveTool] = useState("sgpa");
  const [sgpaList, setSgpaList] = useState(() => {
    try {
      const saved = localStorage.getItem("sgpaList");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const removeSGPA = (id) => setSgpaList((prev) => prev.filter((s) => s.id !== id));

  useEffect(() => {
    localStorage.setItem("sgpaList", JSON.stringify(sgpaList));
  }, [sgpaList]);

  return (
    <main className="gpa-page">
      <header className="gpa-page-header">
        <GpaLogo size={50} />
        <div>
          <h1>{activeTool === "sgpa" ? "SGPA Calculator" : "CGPA Calculator"}</h1>
          <p>{activeTool === "sgpa"
            ? "Enter your credits and grades to see your semester GPA as you type."
            : "Combine your semesters and plan the score you need next."}</p>
        </div>
      </header>
      <div className="gpa-switch" role="group" aria-label="Grade calculator">
        <button aria-pressed={activeTool === "sgpa"} onClick={() => setActiveTool("sgpa")}>
          <Calculator size={17} /> SGPA
        </button>
        <button aria-pressed={activeTool === "cgpa"} onClick={() => setActiveTool("cgpa")}>
          <TrendingUp size={17} /> CGPA
        </button>
      </div>
      {activeTool === "sgpa" ? (
        <SGPA setSgpaList={setSgpaList} sgpaCount={sgpaList.length} />
      ) : (
        <CGPA sgpaList={sgpaList} removeSGPA={removeSGPA} />
      )}
    </main>
  );
}
