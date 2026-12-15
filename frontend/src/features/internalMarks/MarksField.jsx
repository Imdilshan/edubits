import { useState } from "react";

export default function MarksField({ id, label, max, value, onChange }) {
  const [message, setMessage] = useState("");

  function update(event) {
    const raw = event.target.value;
    const score = Number(raw);
    if (score < 0 || score > max) {
      const limit = score < 0 ? 0 : max;
      setMessage("Adjusted to " + limit + ". Enter 0 to " + max + ".");
      onChange(String(limit));
      return;
    }
    setMessage("");
    onChange(raw);
  }

  return (
    <div className="marks-field">
      <label htmlFor={id}>{label}</label>
      <div className="marks-entry">
        <input id={id} type="number" inputMode="decimal" min="0" max={max} step="0.5"
          placeholder="–" value={value} onChange={update}
          onKeyDown={event => {
            if (["e", "E", "+", "-"].includes(event.key)) event.preventDefault();
          }}
          onBlur={() => setMessage("")}
          aria-describedby={message ? id + "-feedback" : undefined}
        />
        <span aria-hidden="true">/ {max}</span>
      </div>
      {message && <small id={id + "-feedback"} role="status">{message}</small>}
    </div>
  );
}
