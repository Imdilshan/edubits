import { useState, useEffect } from "react";
import Select from "react-select";
import "./sgpa.css";
import { Trash2, Plus, Save, RotateCcw, X } from "lucide-react";

import { calculateSemester } from "../../utils/gpa";

const gradeOptions = [
  { value: "qualified", label: "Qualified", points: null, isQualified: true },
  { value: 10, label: "A+", points: 10 },
  { value: 9,  label: "A",  points: 9  },
  { value: 8,  label: "B+", points: 8  },
  { value: 7,  label: "B",  points: 7  },
  { value: 6,  label: "C+", points: 6  },
  { value: 5,  label: "C",  points: 5  },
  { value: 4,  label: "D",  points: 4  },
  { value: 0,  label: "F", points: 0 },
];

const creditOptions = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5" },
  { value: "6", label: "6" },
];

const EXAMPLE_SUBJECTS = [
  { name: "Data Structures", credit: "4", grade: 9 },
  { name: "DBMS",            credit: "3", grade: 8 },
  { name: "Computer Networks", credit: "3", grade: 7 },
];

function SGPADisplay({ value }) {
  const displayed = value;
  if (displayed === null) return null;

  const rating =
    displayed >= 9   ? { label: "Outstanding",   cls: "grade-outstanding" } :
    displayed >= 8   ? { label: "Excellent",      cls: "grade-excellent"   } :
    displayed >= 7   ? { label: "Good",           cls: "grade-good"        } :
    displayed >= 6   ? { label: "Average",        cls: "grade-average"     } :
                       { label: "Needs work",     cls: "grade-poor"        };

  return (
    <div className="sgpa-result-card">
      <div className="result-row">
        <div className="result-main">
          <span className="result-label">SGPA</span>
          <span className={`result-value ${rating.cls}`}>{displayed.toFixed(2)}</span>
        </div>
        <span className={`result-badge ${rating.cls}`}>{rating.label}</span>
      </div>
      <div className="result-bar-wrap">
        <div className="result-bar-track">
          <div
            className={`result-bar-fill ${rating.cls}`}
            style={{ width: `${(displayed / 10) * 100}%` }}
          />
        </div>
        <span className="result-bar-max">/ 10</span>
      </div>
    </div>
  );
}

export default function SGPA({ setSgpaList, sgpaCount }) {
  const [isExample, setIsExample] = useState(() => {
    try {
      return !localStorage.getItem("subjects");
    } catch { return true; }
  });
  const [subjects, setSubjects] = useState(() => {
    try {
      const saved = localStorage.getItem("subjects");
      if (saved) return JSON.parse(saved);
    } catch {
      // Keep the example values when browser storage is unavailable.
    }
    return EXAMPLE_SUBJECTS;
  });

  const [saved, setSaved] = useState(false);
  const semester = calculateSemester(subjects);

  useEffect(() => {
    try {
      localStorage.setItem("subjects", JSON.stringify(subjects));
    } catch {
      // The calculator remains usable when browser storage is unavailable.
    }
  }, [subjects]);

  const clearExample = () => {
    setSubjects([{ name: "", credit: "", grade: "" }]);
    setIsExample(false);
    setSaved(false);
  };

  const addSubject = () => {
    setIsExample(false);
    setSaved(false);
    setSubjects((prev) => [...prev, { name: "", credit: "", grade: 8 }]);
  };

  const deleteSubject = (index) => {
    setSubjects((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length === 0 ? [{ name: "", credit: "", grade: 8 }] : next;
    });
    setIsExample(false);
    setSaved(false);
  };

  const handleChange = (index, field, value) => {
    setIsExample(false);
    setSaved(false);
    setSubjects((prev) =>
      prev.map((sub, i) => {
        if (i !== index) return sub;
        if (field === "name") return { ...sub, name: value };
        if (field === "grade") return { ...sub, grade: value };
        if (value === "") return { ...sub, credit: "" };
        const num = Number(value);
        if (isNaN(num) || num < 0 || num > 10) return sub;
        return { ...sub, credit: String(num) };
      })
    );
  };

  const saveSemester = () => {
    if (!semester) return;
    setSgpaList((prev) => [
      ...prev,
      {
        id: Date.now(),
        ...semester,
        gradedCreditsOnly: true,
        label: `Sem ${sgpaCount + 1}`,
      },
    ]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clearAll = () => {
    setSubjects([{ name: "", credit: "", grade: "" }]);
    setIsExample(false);
    setSaved(false);
    localStorage.removeItem("subjects");
  };

  const formatGradeOption = (opt) => {
    if (opt.isQualified) {
      return <div className="grade-option"><span>{opt.label}</span></div>;
    }
    return (
      <div className="grade-option">
        <span>{opt.label}</span>
        <span className="grade-points">{opt.points} pts</span>
      </div>
    );
  };

  return (
    <div className="sgpa-card card card-panel">
      <div className="card-header">
        <div>
          <h2 className="text-card-title">Enter your subjects, credits and grades</h2>
          <p className="text-body-sm">Qualified subjects and rows without a grade are excluded from SGPA and CGPA credits.</p>
        </div>
      </div>

      {isExample && (
        <div className="example-banner">
          <span>Showing example data</span>
          <button className="btn btn-tertiary btn-sm" onClick={clearExample}>Clear example</button>
        </div>
      )}

      <div className="subjects-table-head">
        <span>Subject</span>
        <span>Credits</span>
        <span>Grade</span>
        <span></span>
      </div>

      {subjects.map((sub, index) => (
        <div className="sgpa-row" key={index}>
          <input
            className="form-input"
            aria-label={`Subject ${index + 1} name`}
            placeholder="e.g. Data Structures"
            value={sub.name}
            onChange={(e) => handleChange(index, "name", e.target.value)}
          />
          <Select
            aria-label={`Subject ${index + 1} credits`}
            options={creditOptions}
            value={sub.credit ? { value: sub.credit, label: sub.credit } : null}
            onChange={(selected) =>
              handleChange(index, "credit", selected ? selected.value : "")
            }
            placeholder="Credits"
            isSearchable={false}
            className="react-select-container"
            classNamePrefix="react-select"
          />
          <Select
            aria-label={`Subject ${index + 1} grade`}
            options={gradeOptions}
            value={gradeOptions.find((opt) => String(opt.value) === String(sub.grade)) || null}
            onChange={(selected) =>
              handleChange(index, "grade", selected ? selected.value : "")
            }
            placeholder="Select grade"
            isSearchable={false}
            formatOptionLabel={formatGradeOption}
            className="react-select-container"
            classNamePrefix="react-select"
          />
          <button
            className="btn-icon-delete"
            onClick={() => deleteSubject(index)}
            title="Remove subject"
            aria-label={`Delete subject ${index + 1}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      <div className="sgpa-actions flex gap-sm flex-wrap">
        <button className="btn btn-primary" onClick={addSubject}>
          <Plus size={16} /> Add Subject
        </button>
        <button className="btn btn-save" onClick={saveSemester} disabled={!semester}>
          <Save size={16} />
          {saved ? "✓ Saved to CGPA" : "Add to CGPA"}
        </button>
        <button className="btn btn-danger" onClick={clearAll}>
          <RotateCcw size={16} /> Clear All
        </button>
      </div>

      {semester !== null && (
        <SGPADisplay value={semester.sgpa} />
      )}
    </div>
  );
}
