import { getTopicIcon } from "../utils/topicIcons";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, CheckCircle2, GraduationCap, Lock, Search, X,
} from "lucide-react";
import { QuizLogo } from "../../../components/ToolLogos";
import api from "../utils/api";
import { getTopicList, QUESTION_COUNT } from "../utils/topicList";
import "../styles/quizShell.css";
import "./TopicsPage.css";

const categories = [
  { mode: "viva", title: "College Viva", icon: GraduationCap },
  { mode: "nptel", title: "NPTEL Prep", icon: BookOpen },
];

export default function TopicsPage() {
  const [topics, setTopics] = useState([]);
  const [status, setStatus] = useState("loading");
  const [mode, setMode] = useState("viva");
  const [query, setQuery] = useState("");
  const search = useRef(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.get("/topics", { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (!Array.isArray(data.topics)) throw new Error("Invalid topic list");
      setTopics(data.topics);
      setStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("error");
    });
    return () => controller.abort();
  }, [retry]);

  const { visible, total, unlocked, completed } = getTopicList(topics, mode, query);
  function clearSearch() {
    setQuery("");
    search.current?.focus();
  }

  return (
    <main className="quiz-shell quiz-topics">
      <header className="qe-heading">
        <QuizLogo size={50} />
        <div>
          <h1 className="quiz-page-title">QuizEngine</h1>
          <p>Pick a topic, practise at your level and review your answers.</p>
        </div>
        <Link className="qe-history" to="/quizzes/history">Attempt history</Link>
      </header>
      <div className="qe-switch" role="group" aria-label="Quiz category">
        {categories.map(({ mode: key, title, icon: Icon }) => (
          <button key={key} aria-pressed={mode === key}
            onClick={() => { setMode(key); setQuery(""); }}>
            <Icon size={18} aria-hidden="true" />{title}
          </button>
        ))}
      </div>
      {status === "loading" && <p className="qe-message" role="status">Loading topics…</p>}
      {status === "error" && (
        <div className="qe-message" role="alert">
          <p>We couldn’t load your topics.</p>
          <button onClick={() => { setStatus("loading"); setRetry(n => n + 1); }}>Try again</button>
        </div>
      )}
      {status === "ready" && (
        <>
          <div className="qe-overview">
            <div className="qe-progress">
              <div><strong>{completed} of {total} completed</strong><span>{unlocked} unlocked</span></div>
              <progress aria-label="Topics completed" max={total || 1} value={completed} />
            </div>
            <div className="qe-search">
              <Search size={18} aria-hidden="true" />
              <input ref={search} aria-label="Search topics" placeholder="Search topics"
                value={query} onChange={e => setQuery(e.target.value)}
                onKeyDown={e => { if (e.key === "Escape") clearSearch(); }} />
              {query && <button aria-label="Clear search" onClick={clearSearch}><X size={18} /></button>}
            </div>
          </div>
          <div className="qe-list-heading">
            <h2>{query.trim() ? "Search results" : "Topics"}</h2>
            <span role="status">{visible.length} {visible.length === 1 ? "topic" : "topics"}</span>
          </div>
          <div className="qe-grid">
            {visible.map(topic => <TopicCard key={topic._id} topic={topic} />)}
          </div>
          {!visible.length && (
            <div className="qe-message">
              {total ? <><p>No matching topics in this category.</p><button onClick={clearSearch}>Clear search</button></>
                : <p>No topics available in this category yet.</p>}
            </div>
          )}
        </>
      )}
    </main>
  );
}

function TopicCard({ topic }) {
  const score = topic.bestPercentage;
  const attempted = score != null || topic.completed || topic.bestScore > 0;
  const count = topic.questionCount == null ? null : Math.min(QUESTION_COUNT, topic.questionCount);
  const locked = !topic.unlocked;
  const available = !locked && count !== 0;
  const action = attempted ? "Practise again" : "Start quiz";
  return (
    <article className="qe-card">
      <div className="qe-card-top">
        <div className="qe-icon">
          {getTopicIcon(topic.name, 32)}
        </div>
        {locked ? <span><Lock size={14} /> Locked</span>
          : topic.completed && <span className="qe-done"><CheckCircle2 size={15} /> Completed</span>}
      </div>
      <h3>{topic.name}</h3>
      {topic.description && <p>{topic.description}</p>}
      <div className="qe-progress">
        <div>
          <span>{count == null ? "Timed quiz" : count + (count === 1 ? " question" : " questions")}</span>
          <strong>{score != null ? "Best " + Number(score.toFixed(1)) + "%"
            : attempted ? "Best " + topic.bestScore + " pts" : "Not attempted"}</strong>
        </div>
        {score != null && <progress aria-label={topic.name + " best score"} max="100" value={score} />}
      </div>
      {available ? (
        <Link to={`/quizzes/${topic._id}`} state={{ topic }} aria-label={action + " · " + topic.name}>
          {action}<ArrowRight size={17} aria-hidden="true" />
        </Link>
      ) : <span className="qe-reason">{locked ? "Complete prerequisites to unlock" : "Questions coming soon"}</span>}
    </article>
  );
}
