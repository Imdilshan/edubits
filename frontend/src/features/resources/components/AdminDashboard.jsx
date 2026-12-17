import CalculatorSelect from "../../../components/CalculatorSelect";
import { Files, Library, FileJson, ShieldCheck, ArrowUpRight, RotateCw, ChevronRight } from "lucide-react";
import "./adminDashboard.css";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/authValue";
import { subjectLabel } from "../yearSubjects";
import { prepareQuestions } from "./questionImport";
import api, {
  fetchResourcesSummary,
  invalidateResourcesSummary,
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
  "Mathematics-II",
  "Basic Data Structures in C++",
  "Semiconductor Physics",
  "COA",
  "DBMS",
  "ADSA",
  "DAA",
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
  "OOPS Using Java",
];

const years = YEAR_OPTIONS.map(value => ({ value, label: value }));
const resourceTypes = Object.entries(RESOURCE_TYPE_LABELS).map(([value, label]) => ({ value, label }));
const quizModes = [
  { value: "viva", label: "College Viva" },
  { value: "nptel", label: "NPTEL Preparation" },
];

function subjects(year) {
  return SUBJECT_OPTIONS.filter(value => year !== "2nd Year" || value !== "Probability & Statistics").map(value => ({ value, label: subjectLabel(year || "2nd Year", value) }));
}

function AdminSelect({ id, options, value, onChange, ...props }) {
  return (
    <CalculatorSelect
      inputId={id}
      options={options}
      value={options.find(option => option.value === value) ?? null}
      onChange={option => onChange(option?.value ?? "")}
      {...props}
    />
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [topics, setTopics] = useState(null);
  const [paperCount, setPaperCount] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [activeTab, setActiveTab] = useState("pyqs");
  const [status, setStatus] = useState("idle");
  const busy = status === "uploading";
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
  const resourceRequired = ["notes", "playlist"].includes(sfResourceType);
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

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const onError = () => { if (!signal.aborted) setLoadError(true); };
    fetchResourcesSummary().then(({ years }) => {
      if (!signal.aborted) setPaperCount(Object.values(years).reduce((sum, n) => sum + n, 0));
    }).catch(onError);
    api.get("/topics", { signal }).then(({ data }) => {
      if (!signal.aborted) setTopics(data.topics);
    }).catch(onError);
    return () => controller.abort();
  }, [refresh]);

  const reload = () => {
    setLoadError(false);
    invalidateResourcesSummary();
    setRefresh(n => n + 1);
  };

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
      reload();
    } catch (err) {
      if (completed) reload();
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
      setErrorMsg(err.response?.data?.message || err.response?.data?.error || err.message || "Upload failed.");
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
      const topic = topics?.find(t => t._id === qjSubject && t.mode === qjMode);
      const questions = prepareQuestions(JSON.parse(await qjFile.text()), topic?._id);
      const payload = JSON.stringify({ questions });
      if (new Blob([payload]).size > 100 * 1024) {
        throw new Error("Split this question bank into smaller files. Each request must be under 100 KB.");
      }
      const { data } = await api.post("/questions/bulk", { questions }, {
        onUploadProgress: ({ loaded, total }) => { if (total) setProgress(Math.round(loaded / total * 100)); },
      });
      setStatus("success");
      setSuccessMsg(`Added ${data.created} questions to ${topic.name}.`);
      reload();
      resetQuestionJson();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.response?.data?.error || err.message || "Upload failed.");
      setStatus("error");
    }
  };

  const renderPyqsTab = () => (
    <form onSubmit={handlePapersSubmit} className="ad-form">
      <fieldset disabled={status === "uploading"} className="ad-form">
        <legend className="ad-sectionTitle">Upload question papers</legend>
        <p className="ad-helpText">Choose one or more PDFs. You can edit each title and attach an optional solution.</p>

        <label className="ad-label" htmlFor="upload-subject">Subject *</label>
        <AdminSelect
          id="upload-subject"
          options={subjects(ppYear)}
          value={ppSubject}
          onChange={setPpSubject}
          isDisabled={busy}
          placeholder="Select subject" required
        />

        <div className="ad-row">
          <div>
            <label className="ad-label" htmlFor="upload-year">Year *</label>
            <AdminSelect
              id="upload-year"
              options={years}
              value={ppYear}
              onChange={year => {
                setPpYear(year);
                if (year === "2nd Year" && ppSubject === "Probability & Statistics") setPpSubject("");
              }}
              isDisabled={busy}
              placeholder="Select year" required
            />
          </div>
          <div>
            <label className="ad-label" htmlFor="upload-semester">Semester</label>
            <input id="upload-semester"
              className="ad-input"
              type="number"
              min="1" max="8"
              placeholder="e.g. 3"
              value={ppSemester}
              onChange={(e) => setPpSemester(e.target.value)}
            />
          </div>
        </div>

        <label className="ad-label" htmlFor="papers">Question PDFs *</label>
        <input id="papers" type="file" multiple accept=".pdf,application/pdf" className="ad-fileInput"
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
          <div key={id} className="ad-fileInputWrapper">
            <p className="ad-fileInfo">{file.name}</p>
            <label className="ad-label" htmlFor={"title-" + id}>Paper title *</label>
            <input id={"title-" + id} className="ad-input" value={title} required maxLength={200}
              onChange={e => editPaper(id, { title: e.target.value })} />
            <label className="ad-label" htmlFor={"solution-" + id}>Solution PDF (optional)</label>
            <input id={"solution-" + id} type="file" className="ad-fileInput" accept=".pdf,application/pdf"
              onChange={e => {
                editPaper(id, { solution: e.target.files[0] });
                e.target.value = "";
              }} />
            {solution && <button type="button" className="ad-btnSecondary"
              onClick={() => editPaper(id, { solution: null })}>Remove solution · {solution.name}</button>}
            <button type="button" className="ad-btnSecondary" aria-label={"Remove " + file.name}
              onClick={() => setPapers(papers.filter(p => p.id !== id))}>Remove paper</button>
          </div>
        ))}

        {status === "uploading" && (
          <div className="upload-progress">
            <progress aria-label="Upload progress" value={progress} max="100" />
            <span>{progress}%</span>
          </div>
        )}

        {errorMsg && <p role="alert" className="ad-error">{errorMsg}</p>}
        {successMsg && <p role="status" className="ad-success">{successMsg}</p>}

        <div className="ad-actions">
          <button type="button" className="ad-btnSecondary" onClick={resetPapers}>
            Reset
          </button>
          <button
            type="submit"
            className="ad-btnPrimary"
            disabled={status === "uploading"}
          >
            {status === "uploading" ? `Uploading… ${progress}%` : "Upload PYQs"}
          </button>
        </div>
      </fieldset>
    </form>
  );

  const renderSingleFileTab = () => (
    <form onSubmit={handleSingleFileSubmit} className="ad-form">
      <h2 className="ad-sectionTitle">Add a resource</h2>

      <label className="ad-label" htmlFor="upload-resource-type">Resource Type *</label>
      <AdminSelect
        id="upload-resource-type"
        options={resourceTypes}
        value={sfResourceType}
        onChange={value => { setSfResourceType(value); setSfFile(null); }}
        isDisabled={busy}
      />

      <label className="ad-label" htmlFor="upload-title">Title *</label>
      <input id="upload-title"
        className="ad-input"
        type="text"
        placeholder="e.g. COA Practice 0"
        value={sfTitle}
        onChange={(e) => setSfTitle(e.target.value)}
        required
      />

      {sfResourceType === "playlist" && <>
        <label className="ad-label" htmlFor="upload-youtube-playlist-url">YouTube Playlist URL *</label>
        <input id="upload-youtube-playlist-url" className="ad-input" type="url" placeholder="https://www.youtube.com/playlist?list=…" value={sfPlaylistUrl} onChange={(e) => setSfPlaylistUrl(e.target.value)} required />
        <label className="ad-label" htmlFor="upload-description-channel-optional">Description / channel (optional)</label>
        <input id="upload-description-channel-optional" className="ad-input" type="text" placeholder="e.g. Gate Smashers · Complete unit-wise playlist" value={sfDescription} onChange={(e) => setSfDescription(e.target.value)} />
      </>}

      {sfResourceType === "notes" && <p className="ad-helpText">Upload a PDF. It will appear in the selected year and subject under Notes.</p>}

      <label className="ad-label" htmlFor="resource-subject">Subject{resourceRequired ? " *" : ""}</label>
      <AdminSelect
        id="resource-subject"
        options={subjects(sfYear)}
        value={sfSubject}
        onChange={setSfSubject}
        isDisabled={busy}
        placeholder="Select subject" required={resourceRequired} isClearable={!resourceRequired}
      />

      <div className="ad-row">
        <div>
          <label className="ad-label" htmlFor="resource-year">Year{resourceRequired ? " *" : ""}</label>
          <AdminSelect
            id="resource-year"
            options={years}
            value={sfYear}
            onChange={year => {
                setSfYear(year);
                if (year === "2nd Year" && sfSubject === "Probability & Statistics") setSfSubject("");
              }}
            isDisabled={busy}
            placeholder="Select year" required={resourceRequired} isClearable={!resourceRequired}
          />
        </div>
        <div>
          <label className="ad-label" htmlFor="resource-semester">Semester</label>
          <input id="resource-semester"
            className="ad-input"
            type="number"
            min="1" max="8"
            placeholder="e.g. 3"
            value={sfSemester}
            onChange={(e) => setSfSemester(e.target.value)}
          />
        </div>
      </div>

      {sfResourceType !== "playlist" && <>
      <label className="ad-label" htmlFor="upload-file">File *</label>
      <input key={sfResourceType} id="upload-file"
        ref={fileInputRefs.sfFile}
        className="ad-fileInput"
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
        <p className="ad-fileInfo">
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

      {errorMsg && <p role="alert" className="ad-error">{errorMsg}</p>}
      {successMsg && <p role="status" className="ad-success">{successMsg}</p>}

      <div className="ad-actions">
        <button type="button" className="ad-btnSecondary" onClick={resetSingleFile}>
          Reset
        </button>
        <button
          type="submit"
          className="ad-btnPrimary"
          disabled={status === "uploading"}
        >
          {status === "uploading" ? `Uploading… ${progress}%` : "Upload Resource"}
        </button>
      </div>
    </form>
  );

  const renderQuestionJsonTab = () => (
    <form onSubmit={handleQuestionJsonSubmit} className="ad-form">
      <h2 className="ad-sectionTitle">Import quiz questions</h2>
      <p className="ad-helpText">
        Choose a topic and upload a JSON array. Use a zero-based index or an array of indices for correctAnswer. Imports add new questions, so upload each file once.
      </p>

      <label className="ad-label" htmlFor="upload-mode">Mode *</label>
      <AdminSelect
        id="upload-mode"
        options={quizModes}
        value={qjMode}
        onChange={value => { setQjMode(value); setQjSubject(""); }}
        isDisabled={busy}
      />

      <label className="ad-label" htmlFor="quiz-topic">Quiz topic *</label>
      <AdminSelect
        id="quiz-topic"
        options={(topics ?? []).filter(t => t.mode === qjMode).map(t => ({ value: t._id, label: t.name }))}
        value={qjSubject}
        onChange={setQjSubject}
        isDisabled={busy}
        placeholder={topics ? "Select topic" : loadError ? "Topics unavailable" : "Loading topics…"} required
      />

      <label className="ad-label" htmlFor="upload-json-file">JSON File *</label>
      <input id="upload-json-file"
        ref={fileInputRefs.qjFile}
        className="ad-fileInput"
        type="file"
        accept="application/json"
        onChange={(e) => setQjFile(e.target.files[0] || null)}
        required
      />
      {qjFile && (
        <p className="ad-fileInfo">
          {qjFile.name} — {(qjFile.size / 1024).toFixed(2)} KB
        </p>
      )}

      <details className="ad-jsonExample">
        <summary>Expected JSON format</summary>
        <pre className="ad-codeBlock">{`[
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

      {errorMsg && <p role="alert" className="ad-error">{errorMsg}</p>}
      {successMsg && <p role="status" className="ad-success">{successMsg}</p>}

      <div className="ad-actions">
        <button type="button" className="ad-btnSecondary" onClick={resetQuestionJson}>
          Reset
        </button>
        <button
          type="submit"
          className="ad-btnPrimary"
          disabled={status === "uploading"}
        >
          {status === "uploading" ? `Uploading… ${progress}%` : "Upload Questions"}
        </button>
      </div>
    </form>
  );

  const sections = [
    { id: "pyqs", name: "PYQs", hint: "Papers & solutions", icon: Files, render: renderPyqsTab },
    { id: "single-file", name: "Resources", hint: "Notes, links & files", icon: Library, render: renderSingleFileTab },
    { id: "question-json", name: "QuizEngine", hint: "Question banks", icon: FileJson, render: renderQuestionJsonTab },
  ];

  const questionCount = topics?.every(t => Number.isInteger(t.questionCount))
    ? topics.reduce((sum, topic) => sum + topic.questionCount, 0) : null;

  return (
    <main className="upload-admin">
      <header className="ad-header">
        <div>
          <span className="ad-badge"><ShieldCheck size={16} /> Administrator</span>
          <h1>Admin panel</h1>
          <p>Signed in as {user.name || user.email}</p>
        </div>
        <dl>
          {[
            ["Papers", paperCount],
            ["Quiz topics", topics?.length],
            ["Questions", questionCount],
          ].map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value?.toLocaleString("en-IN") ?? "—"}</dd></div>
          ))}
        </dl>
      </header>
      {loadError && <div className="ad-error" role="alert">
        Some content couldn’t load. <button type="button" onClick={reload}><RotateCw size={15} /> Retry</button>
      </div>}
      <div className="ad-layout">
        <aside>
          <div role="group" aria-label="Content type" className="ad-switch">
            {sections.map(({ id, name, hint, icon: Icon }) => (
              <button key={id} disabled={busy} aria-pressed={activeTab === id} aria-controls={id}
                onClick={() => {
                  setActiveTab(id);
                  setStatus("idle");
                  setErrorMsg("");
                  setSuccessMsg("");
                }}>
                <Icon size={22} />
                <span>{name}<small>{hint}</small></span>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
          <nav aria-label="Student pages">
            <Link to="/resources">View resources <ArrowUpRight size={16} /></Link>
            <Link to="/quizzes">View quizzes <ArrowUpRight size={16} /></Link>
          </nav>
        </aside>
        <section className="ad-card" aria-label="Upload content">
          {sections.map(({ id, render }) => (
            <fieldset key={id} id={id} hidden={activeTab !== id} disabled={busy}>
              {render()}
            </fieldset>
          ))}
        </section>
      </div>
    </main>
  );
}
