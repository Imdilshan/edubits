import { Files, Paperclip, FileJson } from "lucide-react";
import "./adminDashboard.css";
import { useState, useRef } from "react";
import {
  uploadResource,
  uploadPaperPair,
  createPlaylistLink,
} from "../../../services/resourceService";

const RESOURCE_TYPE_LABELS = {
  notes: "Notes",
  playlist: "Playlist",
  pdf: "PDF (other)",
  image: "Image",
  thumbnail: "Thumbnail",
  other: "Other",
};

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const SUBJECT_OPTIONS = [
  "Mathematics-I",
  "Digital Electronics",
  "Engineering Physics",
  "LTPS",
  "Biology",
  "COA",
  "DBMS",
  "ADSA",
  "Java",
  "Software Engineering",
  "Operating System",
  "Machine Learning",
  "Probability & Statistics",
  "PBL_Java",
  "Computer Networks",
  "Web Development Fundamentals",
  "Business Analytics",
  "Ethical Hacking",
  "Mathematics-II",
  "OOPS Using Java",
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("pyqs");
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [papers, setPapers] = useState([]);
  const nextId = useRef(0);
  const editPaper = (id, fields) => {
    setPapers(items => items.map(item => item.id === id ? { ...item, ...fields } : item));
  };
  const [ppSubject, setPpSubject] = useState("");
  const [ppYear, setPpYear] = useState("");
  const [ppSemester, setPpSemester] = useState("");

  // Single file form state
  const [sfFile, setSfFile] = useState(null);
  const [sfResourceType, setSfResourceType] = useState("notes");
  const [sfTitle, setSfTitle] = useState("");
  const [sfSubject, setSfSubject] = useState("");
  const [sfYear, setSfYear] = useState("");
  const [sfSemester, setSfSemester] = useState("");
  const [sfPlaylistUrl, setSfPlaylistUrl] = useState("");
  const [sfDescription, setSfDescription] = useState("");

  // Question JSON form state
  const [qjFile, setQjFile] = useState(null);
  const [qjSubject, setQjSubject] = useState("");
  const [qjMode, setQjMode] = useState("viva");

  const fileInputRefs = {
    sfFile: useRef(null),
    qjFile: useRef(null),
  };

  const resetPapers = () => {
    setPapers([]);
    setPpSubject("");
    setPpYear("");
    setPpSemester("");
  };

  const resetSingleFile = () => {
    setSfFile(null);
    setSfTitle("");
    setSfSubject("");
    setSfYear("");
    setSfSemester("");
    setSfPlaylistUrl("");
    setSfDescription("");
    if (fileInputRefs.sfFile.current) fileInputRefs.sfFile.current.value = "";
  };

  const resetQuestionJson = () => {
    setQjFile(null);
    setQjSubject("");
    setQjMode("viva");
    if (fileInputRefs.qjFile.current) fileInputRefs.qjFile.current.value = "";
  };

  const handlePapersSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!papers.length) return setErrorMsg("Choose at least one question PDF.");
    if (papers.some(p => !p.title.trim())) return setErrorMsg("Give each paper a title.");
    setStatus("uploading");
    setProgress(0);
    let completed = 0;
    try {
      for (const { file, title, solution } of papers) {
        const metadata = {
          title: title.trim(), subject: ppSubject, year: ppYear, semester: ppSemester || undefined,
        };
        const report = pct => setProgress(Math.round((completed * 100 + pct) / papers.length));
        if (solution) await uploadPaperPair([file, solution], metadata, report);
        else await uploadResource(file, { ...metadata, resourceType: "pyqs" }, report);
        completed++;
      }
      setStatus("success");
      setSuccessMsg(completed === 1 ? "Paper uploaded." : completed + " papers uploaded.");
      resetPapers();
    } catch (err) {
      setPapers(papers.slice(completed));
      const reason = err.response?.data?.message || err.response?.data?.error || err.message || "Upload failed.";
      setErrorMsg(papers[completed].file.name + " — " + reason + " Retry the remaining papers.");
      setStatus("error");
    }
  };

  const handleSingleFileSubmit = async (e) => {
    e.preventDefault();
    if (!sfTitle) return setErrorMsg("Title is required.");
    if (sfResourceType === "playlist" && (!sfPlaylistUrl || !sfSubject || !sfYear)) {
      return setErrorMsg("Playlist URL, subject, and year are required.");
    }
    if (sfResourceType !== "playlist" && !sfFile) return setErrorMsg("Please select a file.");

    setErrorMsg("");
    setSuccessMsg("");
    setStatus("uploading");
    setProgress(0);

    try {
      const metadata = {
        title: sfTitle,
        resourceType: sfResourceType,
        subject: sfSubject || undefined,
        year: sfYear || undefined,
        semester: sfSemester ? Number(sfSemester) : undefined,
        description: sfDescription || undefined,
      };
      const resource = sfResourceType === "playlist"
        ? await createPlaylistLink({ ...metadata, url: sfPlaylistUrl })
        : await uploadResource(
        sfFile,
        metadata,
        setProgress
      );
      setStatus("success");
      setSuccessMsg(`${sfResourceType === "playlist" ? "Playlist added" : "File uploaded"}! ID: ${resource._id}`);
      resetSingleFile();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Upload failed.");
      setStatus("error");
    }
  };

  const handleQuestionJsonSubmit = async (e) => {
    e.preventDefault();
    if (!qjFile) return setErrorMsg("Please select a JSON file.");
    if (!qjSubject) return setErrorMsg("Subject is required.");

    setErrorMsg("");
    setSuccessMsg("");
    setStatus("uploading");
    setProgress(0);

    try {
      // Read and parse JSON file
      const text = await qjFile.text();
      const questions = JSON.parse(text);

      if (!Array.isArray(questions)) {
        throw new Error("JSON must be an array of question objects");
      }

      // Validate question structure
      for (const q of questions) {
        if (!q.text || !q.options || !Array.isArray(q.options) || typeof q.correctAnswer !== "number") {
          throw new Error("Each question must have text, options array, and correctAnswer index");
        }
      }

      // Upload each question via the existing questions API
      // Note: This uses the questions endpoint, not resources
      const api = (await import("../../../services/resourceService")).default;
      const results = [];

      for (const q of questions) {
        const { data } = await api.post("/questions/bulk", {
          questions: [{
            topicId: q.topicId || "", // Will need topic mapping
            text: q.text,
            options: q.options,
            correctAnswer: q.correctAnswer,
            difficulty: q.difficulty || "medium",
            explanation: q.explanation || "",
            tags: q.tags || [],
            timeLimitSeconds: q.timeLimitSeconds || 30,
          }],
        });
        results.push(data);
      }

      setStatus("success");
      setSuccessMsg(`Uploaded ${questions.length} questions for ${qjSubject} (${qjMode})`);
      resetQuestionJson();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Upload failed.");
      setStatus("error");
    }
  };

  const renderPyqsTab = () => (
    <form onSubmit={handlePapersSubmit} style={styles.form}>
      <fieldset disabled={status === "uploading"} style={{ ...styles.form, border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <legend style={styles.sectionTitle}>Upload PYQs</legend>
        <p style={styles.helpText}>Choose one or more papers for this subject. Edit each title and attach a solution if available. The server allows 10 upload requests every 15 minutes.</p>

        <label style={styles.label} htmlFor="upload-subject">Subject *</label>
        <select id="upload-subject"
          style={styles.input}
          value={ppSubject}
          onChange={(e) => setPpSubject(e.target.value)}
          required
        >
          <option value="">Select subject</option>
          {SUBJECT_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <div style={styles.row}>
          <div style={{ flex: "1 1 200px", minWidth: 0 }}>
            <label style={styles.label} htmlFor="upload-year">Year *</label>
            <select id="upload-year"
              style={styles.input}
              value={ppYear}
              onChange={(e) => setPpYear(e.target.value)}
              required
            >
              <option value="">Select year</option>
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: "1 1 200px", minWidth: 0 }}>
            <label style={styles.label} htmlFor="upload-semester">Semester</label>
            <input id="upload-semester"
              style={styles.input}
              type="number"
              min="1" max="8"
              placeholder="e.g. 3"
              value={ppSemester}
              onChange={(e) => setPpSemester(e.target.value)}
            />
          </div>
        </div>

        <label style={styles.label} htmlFor="papers">Question PDFs *</label>
        <input id="papers" type="file" multiple accept=".pdf,application/pdf" style={styles.fileInput}
          onChange={e => {
            const added = Array.from(e.target.files, file => ({
              id: nextId.current++, file, title: file.name.replace(/\.pdf$/i, "").slice(0, 200),
            }));
            setPapers([...papers, ...added]);
            setErrorMsg("");
            setSuccessMsg("");
            e.target.value = "";
          }} />
        {papers.map(({ id, file, title, solution }) => (
          <div key={id} style={styles.fileInputWrapper}>
            <p style={styles.fileInfo}>{file.name}</p>
            <label style={styles.label} htmlFor={"title-" + id}>Paper title *</label>
            <input id={"title-" + id} style={styles.input} value={title} required maxLength={200}
              onChange={e => editPaper(id, { title: e.target.value })} />
            <label style={styles.label} htmlFor={"solution-" + id}>Solution PDF (optional)</label>
            <input id={"solution-" + id} type="file" style={styles.fileInput} accept=".pdf,application/pdf"
              onChange={e => {
                editPaper(id, { solution: e.target.files[0] });
                e.target.value = "";
              }} />
            {solution && <button type="button" style={styles.btnSecondary}
              onClick={() => editPaper(id, { solution: null })}>Remove solution · {solution.name}</button>}
            <button type="button" style={styles.btnSecondary} aria-label={"Remove " + file.name}
              onClick={() => setPapers(papers.filter(p => p.id !== id))}>Remove paper</button>
          </div>
        ))}

        {status === "uploading" && (
          <div className="upload-progress">
            <progress aria-label="Upload progress" value={progress} max="100" />
            <span>{progress}%</span>
          </div>
        )}

        {errorMsg && <p role="alert" style={styles.error}>{errorMsg}</p>}
        {successMsg && <p role="status" style={styles.success}>{successMsg}</p>}

        <div style={styles.actions}>
          <button type="button" style={styles.btnSecondary} onClick={resetPapers}>
            Reset
          </button>
          <button
            type="submit"
            style={status === "uploading" ? styles.btnDisabled : styles.btnPrimary}
            disabled={status === "uploading"}
          >
            {status === "uploading" ? `Uploading… ${progress}%` : "Upload PYQs"}
          </button>
        </div>
      </fieldset>
    </form>
  );

  const renderSingleFileTab = () => (
    <form onSubmit={handleSingleFileSubmit} style={styles.form}>
      <h3 style={styles.sectionTitle}>Upload Single Resource</h3>

      <label style={styles.label} htmlFor="upload-resource-type">Resource Type *</label>
      <select id="upload-resource-type"
        style={styles.input}
        value={sfResourceType}
        onChange={(e) => setSfResourceType(e.target.value)}
      >
        {Object.entries(RESOURCE_TYPE_LABELS).map(([val, label]) => (
          <option key={val} value={val}>{label}</option>
        ))}
      </select>

      <label style={styles.label} htmlFor="upload-title">Title *</label>
      <input id="upload-title"
        style={styles.input}
        type="text"
        placeholder="e.g. COA Practice 0"
        value={sfTitle}
        onChange={(e) => setSfTitle(e.target.value)}
        required
      />

      {sfResourceType === "playlist" && <>
        <label style={styles.label} htmlFor="upload-youtube-playlist-url">YouTube Playlist URL *</label>
        <input id="upload-youtube-playlist-url" style={styles.input} type="url" placeholder="https://www.youtube.com/playlist?list=…" value={sfPlaylistUrl} onChange={(e) => setSfPlaylistUrl(e.target.value)} required />
        <label style={styles.label} htmlFor="upload-description-channel-optional">Description / channel (optional)</label>
        <input id="upload-description-channel-optional" style={styles.input} type="text" placeholder="e.g. Gate Smashers · Complete unit-wise playlist" value={sfDescription} onChange={(e) => setSfDescription(e.target.value)} />
      </>}

      {sfResourceType === "notes" && <p style={styles.helpText}>Upload a PDF. It will appear in the selected year and subject under Notes. Cloudinary may require PDF delivery to be enabled in Settings → Security.</p>}

      <label style={styles.label} htmlFor="upload-subject">Subject{["notes", "playlist"].includes(sfResourceType) ? " *" : ""}</label>
      <select id="upload-subject"
        style={styles.input}
        value={sfSubject}
        onChange={(e) => setSfSubject(e.target.value)}
        required={["notes", "playlist"].includes(sfResourceType)}
      >
        <option value="">Select subject{["notes", "playlist"].includes(sfResourceType) ? "" : " (optional)"}</option>
        {SUBJECT_OPTIONS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <div style={styles.row}>
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <label style={styles.label} htmlFor="upload-year">Year{["notes", "playlist"].includes(sfResourceType) ? " *" : ""}</label>
          <select id="upload-year"
            style={styles.input}
            value={sfYear}
            onChange={(e) => setSfYear(e.target.value)}
            required={["notes", "playlist"].includes(sfResourceType)}
          >
            <option value="">Select year{["notes", "playlist"].includes(sfResourceType) ? "" : " (optional)"}</option>
            {YEAR_OPTIONS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <label style={styles.label} htmlFor="upload-semester">Semester</label>
          <input id="upload-semester"
            style={styles.input}
            type="number"
            min="1" max="8"
            placeholder="e.g. 3"
            value={sfSemester}
            onChange={(e) => setSfSemester(e.target.value)}
          />
        </div>
      </div>

      {sfResourceType !== "playlist" && <>
      <label style={styles.label} htmlFor="upload-file">File *</label>
      <input id="upload-file"
        ref={fileInputRefs.sfFile}
        style={styles.fileInput}
        type="file"
        accept={
          ["notes", "pdf"].includes(sfResourceType)
            ? "application/pdf"
            : "image/jpeg,image/png,image/webp,application/pdf"
        }
        onChange={(e) => setSfFile(e.target.files[0] || null)}
        required
      />
      {sfFile && (
        <p style={styles.fileInfo}>
          {sfFile.name} — {(sfFile.size / 1024 / 1024).toFixed(2)} MB
        </p>
      )}
      </>}

      {status === "uploading" && (
        <div className="upload-progress">
          <progress aria-label="Upload progress" value={progress} max="100" />
          <span>{progress}%</span>
        </div>
      )}

      {errorMsg && <p role="alert" style={styles.error}>{errorMsg}</p>}
      {successMsg && <p role="status" style={styles.success}>{successMsg}</p>}

      <div style={styles.actions}>
        <button type="button" style={styles.btnSecondary} onClick={resetSingleFile}>
          Reset
        </button>
        <button
          type="submit"
          style={status === "uploading" ? styles.btnDisabled : styles.btnPrimary}
          disabled={status === "uploading"}
        >
          {status === "uploading" ? `Uploading… ${progress}%` : "Upload Resource"}
        </button>
      </div>
    </form>
  );

  const renderQuestionJsonTab = () => (
    <form onSubmit={handleQuestionJsonSubmit} style={styles.form}>
      <h3 style={styles.sectionTitle}>Upload Question JSON</h3>
      <p style={styles.helpText}>
        Upload a JSON file with an array of question objects. Questions will be added to the quiz database.
      </p>

      <label style={styles.label} htmlFor="upload-mode">Mode *</label>
      <select id="upload-mode"
        style={styles.input}
        value={qjMode}
        onChange={(e) => setQjMode(e.target.value)}
      >
        <option value="viva">College Viva</option>
        <option value="nptel">NPTEL Preparation</option>
      </select>

      <label style={styles.label} htmlFor="upload-subject">Subject *</label>
      <select id="upload-subject"
        style={styles.input}
        value={qjSubject}
        onChange={(e) => setQjSubject(e.target.value)}
        required
      >
        <option value="">Select subject</option>
        {SUBJECT_OPTIONS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <label style={styles.label} htmlFor="upload-json-file">JSON File *</label>
      <input id="upload-json-file"
        ref={fileInputRefs.qjFile}
        style={styles.fileInput}
        type="file"
        accept="application/json"
        onChange={(e) => setQjFile(e.target.files[0] || null)}
        required
      />
      {qjFile && (
        <p style={styles.fileInfo}>
          {qjFile.name} — {(qjFile.size / 1024).toFixed(2)} KB
        </p>
      )}

      <details style={styles.jsonExample}>
        <summary>Expected JSON format</summary>
        <pre style={styles.codeBlock}>{`[
  {
    "text": "What is a closure?",
    "options": ["A function", "A variable", "A function with its lexical scope", "An object"],
    "correctAnswer": 2,
    "difficulty": "medium",
    "explanation": "A closure is a function that retains access to its lexical scope...",
    "tags": ["javascript", "closures"],
    "timeLimitSeconds": 30
  }
]`}</pre>
      </details>

      {status === "uploading" && (
        <div className="upload-progress">
          <progress aria-label="Upload progress" value={progress} max="100" />
          <span>{progress}%</span>
        </div>
      )}

      {errorMsg && <p role="alert" style={styles.error}>{errorMsg}</p>}
      {successMsg && <p role="status" style={styles.success}>{successMsg}</p>}

      <div style={styles.actions}>
        <button type="button" style={styles.btnSecondary} onClick={resetQuestionJson}>
          Reset
        </button>
        <button
          type="submit"
          style={status === "uploading" ? styles.btnDisabled : styles.btnPrimary}
          disabled={status === "uploading"}
        >
          {status === "uploading" ? `Uploading… ${progress}%` : "Upload Questions"}
        </button>
      </div>
    </form>
  );

  return (
    <div className="upload-admin" style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <p style={styles.subtitle}>Upload and manage resources</p>
      </div>

      <div style={styles.tabs} role="tablist" aria-label="Upload type">
        <button
          disabled={status === "uploading"}
          role="tab"
          aria-selected={activeTab === "pyqs"}
          style={{ ...styles.tab, ...(activeTab === "pyqs" ? styles.tabActive : {}) }}
          onClick={() => { setActiveTab("pyqs"); setErrorMsg(""); setSuccessMsg(""); setStatus("idle"); }}
        >
          <Files size={17} /> PYQs
        </button>
        <button
          disabled={status === "uploading"}
          role="tab"
          aria-selected={activeTab === "single-file"}
          style={{ ...styles.tab, ...(activeTab === "single-file" ? styles.tabActive : {}) }}
          onClick={() => { setActiveTab("single-file"); setErrorMsg(""); setSuccessMsg(""); setStatus("idle"); }}
        >
          <Paperclip size={17} /> Single File
        </button>
        <button
          disabled={status === "uploading"}
          role="tab"
          aria-selected={activeTab === "question-json"}
          style={{ ...styles.tab, ...(activeTab === "question-json" ? styles.tabActive : {}) }}
          onClick={() => { setActiveTab("question-json"); setErrorMsg(""); setSuccessMsg(""); setStatus("idle"); }}
        >
          <FileJson size={17} /> Question JSON
        </button>
      </div>

      <div style={styles.card} role="tabpanel">
        {activeTab === "pyqs" && renderPyqsTab()}
        {activeTab === "single-file" && renderSingleFileTab()}
        {activeTab === "question-json" && renderQuestionJsonTab()}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 860,
    margin: "0 auto",
    padding: "24px 16px",
  },
  header: {
    marginBottom: 24,
  },
  title: {
    font: "400 clamp(2.5rem, 6vw, 4rem)/1.05 var(--font-serif)",
    margin: 0,
    color: "var(--text)",
  },
  subtitle: {
    fontSize: 14,
    color: "var(--muted)",
    margin: "8px 0 0",
  },
  tabs: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
    borderBottom: "1px solid var(--border)",
    paddingBottom: 8,
  },
  tab: {
    padding: "10px 16px",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "var(--surface)",
    color: "var(--text-secondary)",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    transition: "all 0.15s",
  },
  tabActive: {
    background: "var(--ink)",
    borderColor: "var(--ink)",
    color: "var(--paper)",
  },
  card: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    padding: "clamp(1rem, 4vw, 2rem)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  sectionTitle: {
    margin: "0 0 4px",
    fontSize: 18,
    fontWeight: 600,
  },
  helpText: {
    margin: "0 0 16px",
    fontSize: 13,
    color: "var(--muted)",
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
    color: "var(--text-secondary)",
  },
  input: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text)",
    fontSize: 14,
    width: "100%",
    boxSizing: "border-box",
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
  },
  fileGroup: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
    gap: 16,
  },
  fileInputWrapper: {
    overflowWrap: "anywhere",
    padding: 12,
    border: "1px solid var(--border)",
    borderRadius: 12,
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  fileInput: {
    maxWidth: "100%",
    fontSize: 13,
  },
  fileInfo: {
    fontSize: 12,
    color: "var(--muted)",
    margin: 0,
  },
  error: {
    color: "var(--danger)",
    fontSize: 13,
    margin: 0,
  },
  success: {
    color: "var(--success)",
    fontSize: 13,
    margin: 0,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "flex-end",
    marginTop: 8,
  },
  btnPrimary: {
    padding: "10px 20px",
    borderRadius: 8,
    border: "none",
    background: "var(--ink)",
    color: "var(--paper)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
  },
  btnSecondary: {
    padding: "10px 16px",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "transparent",
    color: "var(--text)",
    cursor: "pointer",
    fontWeight: 500,
    fontSize: 14,
  },
  btnDisabled: {
    padding: "10px 20px",
    borderRadius: 8,
    border: "none",
    background: "var(--surface-3)",
    color: "var(--muted)",
    cursor: "not-allowed",
    fontWeight: 600,
    fontSize: 14,
  },
  jsonExample: {
    marginTop: 8,
  },
  codeBlock: {
    background: "var(--bg)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    padding: 12,
    fontSize: 12,
    overflow: "auto",
    color: "var(--text-secondary)",
    whiteSpace: "pre-wrap",
  },
};
