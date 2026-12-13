import ProductPreview from "../features/homepage/ProductPreview";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { getTheme, toggleTheme } from "../utils/theme";

export default function AuthIntro() {
  const [theme, setTheme] = useState(getTheme);
  const dark = theme === "dark";

  return (
    <aside className="auth-left">
      <header>
        <Link to="/" className="auth-left-brand">
          <img src="/images/edubits-squirrel.svg" alt="" width="30" height="30" />
          Edubits
        </Link>
        <button type="button" aria-label="Dark mode" aria-pressed={dark}
          onClick={() => setTheme(toggleTheme())}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>
      <div className="auth-left-copy">
        <h2>A <em>calmer</em> way to study.</h2>
        <p>Find past papers, practise quizzes and calculate your grades in one place.</p>
        <ProductPreview sizes="(min-width: 1400px) 800px, 50vw" loading="lazy" alt="Edubits resources organised by year" />
      </div>
    </aside>
  );
}
