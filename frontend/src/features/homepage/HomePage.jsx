import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useAuth } from "../../context/authValue";
import HomeFooter from "./HomeFooter";
import { featuredTools, otherTools } from "./homeData";
import "./homepage.css";

function ToolCard({ tool, featured }) {
  const Icon = tool.icon;
  return (
    <Link to={tool.href} className={featured ? "hp-feature" : "hp-calculator"}>
      <Icon size={featured ? 132 : 38} />
      <div className="hp-tool-content">
        <h3>{tool.name}</h3>
        <p>{tool.desc}</p>
        {featured && <span className="hp-action">{tool.action} <ArrowRight size={17} /></span>}
      </div>
      {!featured && <ChevronRight size={18} aria-hidden="true" />}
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

      <section className="hp-tools-section" aria-labelledby="study-tools">
        <h2 id="study-tools">Your study tools</h2>
        <div className="hp-featured">
          {featuredTools.map(tool => <ToolCard key={tool.href} tool={tool} featured />)}
        </div>
        <div className="hp-calculators" role="group" aria-label="Calculators">
          {otherTools.map(tool => <ToolCard key={tool.href} tool={tool} />)}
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
