import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../utils/api";
import "../styles/quizShell.css";
import "./HistoryPage.css";

export default function LeaderboardPage() {
  const [summary, setSummary] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api.get("/leaderboard", { signal })
      .then(({ data }) => { if (!signal.aborted) setSummary(data); })
      .catch(() => { if (!signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [retry]);

  return (
    <main className="quiz-shell attempt-page">
      <Link to="/quizzes"><ArrowLeft size={16} /> All topics</Link>
      <h1 className="quiz-page-title">Your leaderboard position</h1>
      <p>Your rank is based on total points. Other students’ names and scores stay private.</p>
      {failed ? (
        <div className="attempt-empty" role="alert">
          <p>Couldn’t load your position.</p>
          <button onClick={() => { setFailed(false); setRetry(retry + 1); }}>Try again</button>
        </div>
      ) : !summary ? <p role="status">Loading your position…</p> : (
        <dl className="attempt-summary">
          <div><dt>Rank</dt><dd>{summary.rank ? `#${summary.rank}` : "Unranked"}</dd></div>
          <div><dt>Points</dt><dd>{summary.score ?? 0}</dd></div>
          <div><dt>Participants</dt><dd>{summary.participantCount ?? 0}</dd></div>
        </dl>
      )}
      <Link to="/quizzes/history">Attempt history</Link>
    </main>
  );
}
