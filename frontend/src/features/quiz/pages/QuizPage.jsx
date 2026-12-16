import { getTopicIcon } from "../utils/topicIcons";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Focus, ListChecks,
  Maximize2, Minimize2, RotateCcw, Send, Square, Target, X,
} from "lucide-react";
import { useAuth } from "../../../context/authValue";
import api from "../utils/api";
import { formatTime } from "../utils/algorithms";
import { QUESTION_COUNT } from "../utils/topicList";
import { questionLimit, recordChoice, timeLabel, toggleChoice } from "../utils/round";
import "../styles/quizShell.css";
import "./QuizPage.css";

function Preview({ topic, questions, onStart }) {
  return (
    <main className="quiz-shell round-shell">
      <Link to="/quizzes" className="round-back"><ArrowLeft size={17} /> All topics</Link>
      <section className="round-panel round-preview">
        <div className="round-art">
          {getTopicIcon(topic.name, 70)}
        </div>
        <h1>{topic.name}</h1>
        {topic.description && <p>{topic.description}</p>}
        <dl className="round-facts">
          <div><dt><ListChecks />Questions</dt><dd>{questions.length}</dd></div>
          <div><dt><Clock3 />Per question</dt><dd>{timeLabel(questions)}</dd></div>
          <div><dt><Target />To pass</dt><dd>{topic.passingScore ?? 60}%</dd></div>
        </dl>
        <p>Confirm each answer before time runs out. You can review answers and explanations after submitting.</p>
        <button className="round-primary" onClick={onStart}>Start quiz <ArrowRight size={18} /></button>
        <small><Focus size={16} /> Focus mode starts with the first question.</small>
      </section>
    </main>
  );
}

function Question({ question, index, count, onNext, error, submitting }) {
  const limit = questionLimit(question);
  const [deadline] = useState(() => Date.now() + limit * 1000);
  const [remaining, setRemaining] = useState(limit);
  const [choices, setChoices] = useState([]);
  const [answer, setAnswer] = useState(null);
  const title = useRef(null);
  const next = useRef(null);
  const multi = question.isMultiSelect;
  const last = index + 1 === count;

  useEffect(() => {
    window.scrollTo(0, 0);
    title.current.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (answer && !submitting) next.current?.focus();
  }, [answer, submitting]);

  useEffect(() => {
    if (answer) return;
    // Derive the countdown from a deadline so a background tab cannot pause it.
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) setAnswer(recordChoice(question, [], 0));
    };
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [answer, deadline, question]);

  function confirm() {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    setRemaining(seconds);
    setAnswer(recordChoice(question, choices, seconds));
  }

  return (
    <section className="round-panel round-question" aria-labelledby="question-text">
      <div className="round-status">
        <span>Question <strong>{index + 1}</strong> of {count}</span>
        <span role="timer" aria-label="Time remaining" className="round-clock" data-urgent={!answer && remaining <= 10}>
          <Clock3 size={17} />{formatTime(remaining)}
        </span>
      </div>
      <span className="round-announcement" role="status">
        {!answer && remaining <= 10 ? "Ten seconds or less remaining." : ""}
      </span>
      <progress aria-label="Quiz progress" max={count} value={index + 1} />
      <h1 id="question-text" ref={title} tabIndex={-1}>{question.text}</h1>
      <p id="answer-hint">{multi ? "Select all that apply." : "Choose one answer."}</p>
      <div className="round-options" role="group" aria-labelledby="question-text" aria-describedby="answer-hint">
        {question.options.map((option, i) => {
          const selected = (answer?.selectedOptions ?? choices).includes(i);
          return (
            <button key={i} className="round-option" aria-pressed={selected} disabled={!!answer}
              onClick={() => setChoices(previous => toggleChoice(previous, i, multi))}>
              <span>{String.fromCharCode(65 + i)}</span>
              <span>{option}</span>
              {selected ? <Check size={19} /> : multi && <Square size={17} />}
            </button>
          );
        })}
      </div>
      {answer && (
        <div role="status" className="round-note">
          {answer.timedOut ? <Clock3 size={18} /> : <CheckCircle2 size={18} />}
          {answer.timedOut ? "Time’s up. No answer recorded." : "Answer recorded. Review it after submitting."}
        </div>
      )}
      {error && <p className="round-error" role="alert">{error}</p>}
      {answer ? (
        <button ref={next} className="round-primary" onClick={() => onNext(answer)}>
          {error ? "Retry submission" : last ? "Submit quiz" : "Next question"}
          {last ? <Send size={17} /> : <ArrowRight size={18} />}
        </button>
      ) : (
        <button className="round-primary" disabled={!choices.length} onClick={confirm}>
          Confirm answer <Check size={18} />
        </button>
      )}
    </section>
  );
}

export default function QuizPage() {
  const { topicId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { updateScore } = useAuth();
  const [round, setRound] = useState(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState(false);
  const [focus, setFocus] = useState(true);
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const answers = useRef([]);
  const started = useRef(0);
  const elapsed = useRef(null);
  const exitDialog = useRef(null);

  const load = useCallback(async (signal) => {
    setError("");
    try {
      const { data } = await api.post("/quiz/start", { topicId, count: QUESTION_COUNT }, { signal });
      if (!data.questions?.length) throw new Error("No questions");
      if (!signal?.aborted) setRound(data);
    } catch (err) {
      if (!signal?.aborted) setError(err.response?.data?.error || "Couldn’t load this quiz. Please try again.");
    }
  }, [topicId]);

  useEffect(() => {
    const controller = new AbortController();
    window.scrollTo(0, 0);
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  if (!round) {
    if (!error) return <div role="status" className="quiz-loading">Preparing your quiz…</div>;
    return (
      <main className="quiz-shell round-shell">
        <Link to="/quizzes" className="round-back"><ArrowLeft size={17} /> All topics</Link>
        <div className="round-panel"><p role="alert">{error}</p>
          <button className="round-primary" onClick={() => load()}><RotateCcw size={17} /> Try again</button>
        </div>
      </main>
    );
  }

  const { questions, sessionToken } = round;
  const topic = { ...state?.topic, ...round.topic, _id: topicId };
  if (!active) return <Preview topic={topic} questions={questions} onStart={() => {
    started.current = Date.now();
    setActive(true);
  }} />;

  async function advance(answer) {
    if (submitting) return;
    // Keep exactly one answer per question, including when submission is retried.
    answers.current[index] = answer;
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }
    setSubmitting(true);
    elapsed.current ??= Math.round((Date.now() - started.current) / 1000);
    setError("");
    try {
      const { data } = await api.post("/quiz/submit", {
        topicId, answers: answers.current, sessionToken,
        timeTakenSeconds: elapsed.current,
      });
      updateScore(data.newTotalScore);
      navigate("/quizzes/results", { state: { result: data, topic, questions }, replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Couldn’t submit. Your answers are still here.");
      setSubmitting(false);
    }
  }

  return (
    <main className="quiz-shell round-shell" data-focus={focus} aria-busy={submitting}>
      <header className="round-toolbar">
        <div>{getTopicIcon(topic.name, 32)}{topic.name}</div>
        <button aria-label="Focus mode" title={focus ? "Exit focus mode" : "Enter focus mode"} aria-pressed={focus} onClick={() => setFocus(!focus)}>
          {focus ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          <span>Focus mode</span>
        </button>
        <button aria-label="Leave quiz" onClick={() => exitDialog.current.showModal()} disabled={submitting}>
          <X size={19} />
        </button>
      </header>
      <fieldset className="round-body" disabled={submitting}>
        <Question key={index} question={questions[index]} index={index} count={questions.length}
          onNext={advance} error={error} submitting={submitting} />
      </fieldset>
      {submitting && <p role="status">Submitting your quiz…</p>}
      <dialog className="round-exit" ref={exitDialog} aria-labelledby="exit-title" aria-describedby="exit-description">
        <h2 id="exit-title">Leave this quiz?</h2>
        <p id="exit-description">Your answers won’t be saved. The timer continues while you decide.</p>
        <form method="dialog">
          <button className="round-primary">Keep practising</button>
          <Link to="/quizzes" replace>Leave quiz</Link>
        </form>
      </dialog>
    </main>
  );
}
