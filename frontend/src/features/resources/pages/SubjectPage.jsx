import { ResourcesLogo } from "../../../components/ToolLogos";
import { subjectLabel } from "../yearSubjects";
import { groupPapers } from "../papers";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FileText,
  BookOpen,
  BadgeCheck,
  ListVideo,
  FileQuestion,
  Loader2,
  AlertCircle,
  ArrowLeft,
  CheckSquare,
  Square,
  ExternalLink,
  Download,
  Trash2,
  Eye,
} from "lucide-react";
import { useAuth } from "../../../context/authValue";
import { deleteResource, fetchResources } from "../../../services/resourceService";
import { useResourcesProgress } from "../resourcesProgressContext";
import PdfViewer from "../components/PdfViewer";
import "./Resources.css";

const TABS = [
  { id: "pyqs", label: "PYQs", icon: FileQuestion },
  { id: "playlists", label: "Playlists", icon: ListVideo },
  { id: "notes", label: "Notes", icon: FileText },
];

const getAttachmentUrl = (url) => url?.replace("/upload/", "/upload/fl_attachment/") || url;

function ManagePapers({ files, onPreview, onRemove }) {
  const [pending, setPending] = useState(null);
  const [failure, setFailure] = useState("");

  async function remove(file) {
    const label = file.variant === "solution" ? "Solution" : "Questions";
    const details = [file.year, subjectLabel(file.year, file.subject), label, file.title].join(" · ");
    if (!window.confirm(`Delete this PDF for everyone?\n\n${details}\n\nOnly this file will be removed. Make sure you have a backup. This cannot be undone.`)) return;
    setPending(file._id);
    setFailure("");
    try {
      await deleteResource(file._id);
      onRemove(file._id);
    } catch (error) {
      setFailure(error.response?.data?.message || "Couldn’t delete this PDF. Refresh the page and check the file before retrying.");
    } finally {
      setPending(null);
    }
  }

  return (
    <details className="manage-papers">
      <summary>Manage uploaded PDFs ({files.length})</summary>
      <p>Preview each file before deleting it. Download a backup from the paper card first.</p>
      {failure && <p role="alert">{failure}</p>}
      {files.map(file => (
        <div className="manage-paper" key={file._id}>
          <div>
            <strong>{file.title || "Untitled paper"}</strong>
            <small>{file.variant === "solution" ? "Solution" : "Questions"}
              {file.createdAt && " · " + new Date(file.createdAt).toLocaleString("en-IN")}
            </small>
          </div>
          <button type="button" disabled={!file.url || !!pending} onClick={() => onPreview(file)}>
            <Eye size={16} /> Preview
          </button>
          <button type="button" disabled={!!pending} onClick={() => remove(file)}>
            <Trash2 size={16} /> {pending === file._id ? "Deleting…" : "Delete PDF"}
          </button>
        </div>
      ))}
    </details>
  );
}

export default function SubjectPage() {
  const { year, subject } = useParams();
  const { user } = useAuth();
  const decodedYear = decodeURIComponent(year);
  const decodedSubject = decodeURIComponent(subject);
  const { progressMap, saveProgress } = useResourcesProgress();

  const [activeTab, setActiveTab] = useState("pyqs");
  const [pyqs, setPyqs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Viewer state
  const [viewer, setViewer] = useState({ open: false, url: "", title: "", variant: "", linkedUrl: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resources = await fetchResources({ year: decodedYear, subject: decodedSubject });
      setPyqs(resources.filter((resource) => resource.resourceType === "pyqs"));
      setPlaylists(resources.filter((resource) => resource.resourceType === "playlist"));
      setNotes(resources.filter((resource) => resource.resourceType === "notes"));
    } catch {
      setError("Failed to load resources. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [decodedYear, decodedSubject]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAttemptedToggle = async (paperKey, current) => {
    const next = !current;
    try {
      await saveProgress(paperKey, { attempted: next });
    } catch {
      console.error("[Resources] Attempt status could not be saved");
    }
  };

  const openViewer = (resource, linkedResource) => {
    setViewer({
      open: true,
      url: resource.url,
      title: resource.title,
      variant: resource.variant,
      linkedUrl: linkedResource?.url || "",
    });
  };

  const closeViewer = () => setViewer({ open: false, url: "", title: "", variant: "", linkedUrl: "" });

  const toggleVariant = () => {
    if (viewer.linkedUrl) {
      setViewer((v) => ({
        ...v,
        url: v.linkedUrl,
        title: v.variant === "questions" ? v.title.replace(" (Solution)", "") + " (Solution)" : v.title.replace(" (Solution)", ""),
        variant: v.variant === "questions" ? "solution" : "questions",
        linkedUrl: v.url,
      }));
    }
  };

  const paperPairs = useMemo(() => groupPapers(pyqs), [pyqs]);

  if (loading) return <div className="resources-loading"><Loader2 className="spin" size={32} /> Loading resources…</div>;
  if (error) return <div className="resources-error"><AlertCircle size={32} /> {error} <button onClick={loadData}>Retry</button></div>;

  const renderPyqsTab = () => (
    <div className="resources-tab-content">
      {user?.role === "admin" && pyqs.length > 0 && (
        <ManagePapers files={pyqs} onPreview={openViewer}
          onRemove={id => setPyqs(current => current.filter(file => file._id !== id))} />
      )}
      {paperPairs.length > 0 ? (
      <div className="paper-pairs-grid">
        {paperPairs.map(({ id, paperKey, questions, solution }) => {
            const { title, paperTag } = questions || solution;
            const progress = progressMap[paperKey] || { attempted: false };
            return (
              <div key={id} className="paper-pair-card">
                <div className="paper-pair-header">
                  <h4 className="paper-pair-title">{title || paperTag || "Untitled paper"}</h4>
                  {paperTag && title && paperTag !== title && (
                    <span className="paper-tag">{paperTag}</span>
                  )}
                </div>

                <div className={`paper-pair-pdfs ${questions && solution ? "" : "paper-pair-pdfs-single"}`}>
                  {questions && (
                    <div className="pdf-card questions-card">
                      <div className="pdf-card-badge questions">Questions</div>
                      <button
                        className="pdf-card-preview"
                        onClick={() => openViewer(questions, solution)}
                        disabled={!questions.url}
                      >
                        <BookOpen size={32} aria-hidden="true" />
                        <span>Open Questions</span>
                      </button>
                      {questions.url && (
                      <a href={getAttachmentUrl(questions.url)} download className="pdf-card-external" aria-label="Download questions PDF" title="Download questions PDF">
                        <Download size={14} />
                      </a>
                      )}
                    </div>
                  )}

                  {solution && (
                    <div className="pdf-card solution-card">
                      <div className="pdf-card-badge solution">Solution</div>
                      <button
                        className="pdf-card-preview"
                        onClick={() => openViewer(solution, questions)}
                        disabled={!solution?.url}
                      >
                        <BadgeCheck size={32} aria-hidden="true" />
                        <span>Open Solution</span>
                      </button>
                      <a href={getAttachmentUrl(solution.url)} download className="pdf-card-external" aria-label="Download solution PDF" title="Download solution PDF">
                        <Download size={14} />
                      </a>
                    </div>
                  )}
                </div>

                {questions && paperKey && (
                  <div className="paper-pair-actions">
                    <button
                      className={`attempt-btn ${progress.attempted ? "done" : ""}`}
                      onClick={() => handleAttemptedToggle(paperKey, progress.attempted)}
                    >
                      {progress.attempted ? <CheckSquare size={16} /> : <Square size={16} />}
                      <span>{progress.attempted ? "Attempted" : "Mark Attempted"}</span>
                    </button>
                  </div>
                )}
              </div>
            );
        })}
      </div>
      ) : (
        <div className="resources-empty">
          <FileQuestion size={48} />
          <p>No past papers uploaded for this subject yet</p>
        </div>
      )}
    </div>
  );

  const renderPlaylistsTab = () => (
    <div className="resources-tab-content">
      {playlists.length === 0 ? (
        <div className="resources-empty">
          <ListVideo size={48} />
          <p>No playlists found for this subject</p>
        </div>
      ) : (
        <div className="playlists-grid">
          {playlists
            .filter((playlist) => !(
              decodedSubject === "Computer Networks" &&
              (playlist.title || "").trim().toLowerCase() === "cn unit 1"
            ))
            .sort((a, b) => {
            const getUnit = (title) => Number(title.match(/\bunit\s*(\d+)\b/i)?.[1] || Infinity);
            return getUnit(a.title || "") - getUnit(b.title || "");
            })
            .map((pl) => (
            <div key={pl._id} className="playlist-card">
              <div className="playlist-thumb">
                {extractPlaylistId(pl.url) ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(extractPlaylistId(pl.url))}`}
                    title={`${pl.title} preview`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : <ListVideo size={36} aria-hidden="true" />}
              </div>
              <div className="playlist-info">
                <h4>{pl.title}</h4>
                <p>{pl.description || "Playlist"}</p>
                <a href={pl.url} target="_blank" rel="noopener noreferrer" className="playlist-link">
                  <ExternalLink size={14} /> Open on YouTube
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderNotesTab = () => (
    <div className="resources-tab-content">
      {notes.length === 0 ? (
        <div className="resources-empty">
          <FileText size={48} />
          <p>No notes found for this subject</p>
        </div>
      ) : (
        <div className="notes-list">
          {notes.map((note) => (
            <div key={note._id} className="note-card">
              <h4>{note.title}</h4>
              <p>{note.description || ""}</p>
              <button type="button" className="note-link" onClick={() => openViewer(note, null)}>
                <Eye size={14} /> View PDF
              </button>
              <a href={getAttachmentUrl(note.url)} download className="note-link">
                <Download size={14} /> Download PDF
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  function extractPlaylistId(url) {
    try {
      const parsed = new URL(url);
      return parsed.searchParams.get("list") || "";
    } catch { return ""; }
  }

  return (
    <div className="resources-page subject-page">
      <header className="resources-header subject-page-header">
        <div className="header-content">
          <h1>
            <ResourcesLogo size={36} />
            {subjectLabel(decodedYear, decodedSubject)}
          </h1>
          <span className="year-badge">{decodedYear}</span>
        </div>

        <Link
          to={`/resources/${encodeURIComponent(decodedYear)}`}
          className="back-link"
        >
          <ArrowLeft size={16} />
          Back
        </Link>
      </header>


      <div className="resources-tabs" role="tablist" aria-label="Study materials">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="resources-tab-panel">
        {activeTab === "pyqs" && renderPyqsTab()}
        {activeTab === "playlists" && renderPlaylistsTab()}
        {activeTab === "notes" && renderNotesTab()}
      </div>

      <PdfViewer
        key={String(viewer.open)}
        isOpen={viewer.open}
        onClose={closeViewer}
        url={viewer.url}
        title={viewer.title}
        variant={viewer.variant}
        onToggleVariant={toggleVariant}
        linkedUrl={viewer.linkedUrl}
      />
    </div>
  );
}
