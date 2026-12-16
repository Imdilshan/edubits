import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RotateCcw, History } from "lucide-react";
import api from "../utils/api";
import { getTopicIcon } from "../utils/topicIcons";
import { formatTime } from "../utils/algorithms";
import "../styles/quizShell.css";
import "./HistoryPage.css";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function HistoryPage() {
  const [attempts, setAttempts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api.get("/quiz/history", { signal })
      .then(({ data }) => { if (!signal.aborted) setAttempts(data.attempts); })
      .catch(() => { if (!signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [retry]);

  const count = attempts?.length || 0;
  const average = count ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / count) : 0;

  return (
    <main className="quiz-shell attempt-page">
      <Link to="/quizzes"><ArrowLeft size={16} /> All topics</Link>
      <h1 className="quiz-page-title">Attempt history</h1>
      {failed ? (
        <div className="attempt-empty" role="alert">
          <p>Couldn’t load your attempts.</p>
          <button onClick={() => { setFailed(false); setRetry(retry + 1); }}>Try again</button>
        </div>
      ) : !attempts ? <p role="status">Loading attempts…</p> : !count ? (
        <div className="attempt-empty">
          <History size={32} />
          <h2>No attempts yet</h2>
          <p>Finish a quiz to see your scores here.</p>
          <Link to="/quizzes">Browse topics</Link>
        </div>
      ) : (
        <>
          <p>Showing up to 20 recent attempts, newest first.</p>
          <dl className="attempt-summary">
            <div><dt>Attempts</dt><dd>{count}</dd></div>
            <div><dt>Passed</dt><dd>{attempts.filter(a => a.passed).length}</dd></div>
            <div><dt>Average</dt><dd>{average}%</dd></div>
          </dl>
          <Link to="/quizzes/leaderboard">View your rank</Link>
          <ol className="attempt-list">
            {attempts.map(({ topic, createdAt, percentage, score, passed, answerCount, timeTakenSeconds }, i) => {
              return (
                <li key={createdAt + i}>
                  {getTopicIcon(topic?.name)}
                  <div>
                    <h2>{topic?.name || "Unavailable topic"}</h2>
                    <time dateTime={createdAt}>{dateFormat.format(new Date(createdAt))}</time>
                    <p>{answerCount} {answerCount === 1 ? "question" : "questions"} · {score} pts
                      {timeTakenSeconds != null && " · " + formatTime(timeTakenSeconds)}</p>
                  </div>
                  <div className="attempt-score">
                    <strong>{percentage}%</strong>
                    <span>{passed ? "Passed" : "Below target"}</span>
                  </div>
                  {topic?._id && <Link to={`/quizzes/${topic._id}`} state={{ topic }} aria-label={`Retake ${topic.name}`}>
                    <RotateCcw size={15}/> Retake
                  </Link>}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </main>
  );
}
