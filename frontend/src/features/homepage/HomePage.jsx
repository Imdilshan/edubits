import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useAuth } from "../../context/authValue";
import HomeFooter from "./HomeFooter";
import { featuredTools, otherTools } from "./homeData";
import "./homepage.css";

function ToolCard({ tool, index, featured }) {
  const Icon = tool.icon;
  return (
    <Link
      to={tool.href}
      className={`hp-tool-card${featured ? " hp-tool-card--featured" : ""}`}
      style={{ animationDelay: `${index * (featured ? 0.08 : 0.06)}s` }}
    >
      <div className={`hp-tool-icon${featured ? " hp-tool-icon--large" : ""}`}><Icon /></div>
      <div className="hp-tool-content">
        <h3 className="hp-tool-name">{tool.name}</h3>
        <p className="hp-tool-desc">{tool.desc}</p>
      </div>
      {featured && <span className="hp-tool-arrow"><ChevronRight size={20} /></span>}
    </Link>
  );
}

function MemberView({ name }) {
  return (
    <main className="hp-main">
      <header className="hp-hero">
        <h1 className="hp-headline">
          Welcome back, <br />
          <span>{name}</span>
        </h1>

      </header>

      <section className="hp-tools-section">
        <div className="hp-tool-group">
          <h2 className="hp-group-title">Popular tools</h2>
          <div className="hp-tool-grid hp-tool-grid--featured">
            {featuredTools.map((tool, i) => (
              <ToolCard key={tool.href} tool={tool} index={i} featured />
            ))}
          </div>
        </div>

        <div className="hp-tool-group">
          <h2 className="hp-group-title">Other tools</h2>
          <div className="hp-tool-grid">
            {otherTools.map((tool, i) => (
              <ToolCard key={tool.href} tool={tool} index={i} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="hp-everything">
      <MemberView name={user?.name || "Student"} />
      <HomeFooter />
    </div>
  );
}
