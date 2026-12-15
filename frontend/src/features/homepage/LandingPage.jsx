import HomeFooter from "./HomeFooter";
import { ResourceShowcase, Squirrel, StudyPreview } from "./StudyPreview";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Menu, MessageCircle, Moon, Sun, X } from "lucide-react";
import { GitHubIcon } from "./BrandIcons";
import { communityUrl, features } from "./homeData";
import { getTheme, toggleTheme } from "../../utils/theme";
import "./landing.css";

const repository = "https://github.com/Imdilshan/edubits";
const menus = [
  { name: "Getting Started", links: [
    { label: "PYQs", description: "Find previous year papers and solutions by subject.", action: "Browse PYQs", href: "/resources" },
    { label: "Viva", description: "Practice for your viva with topic-wise quizzes.", href: "/quizzes" },
    { label: "SGPA Calculator", description: "Calculate your semester GPA from your grades and credits.", href: "/sgpa" },
  ] },
  { name: "Useful Links", links: [
    { label: "About Us", description: "Meet the team behind Edubits.", href: "/about" },
    { label: "Documentation", description: "Explore the tools and learn how to use Edubits.", href: repository + "#readme" },
    { label: "GitHub", description: "Contribute to Edubits on GitHub.", href: repository },
  ] },
];

function SiteNav({ dark, toggleTheme }) {
  const [active, setActive] = useState(null);
  const drawer = useRef(null);
  const nav = useRef(null);

  useEffect(() => {
    function outside(event) {
      if (!nav.current?.contains(event.target)) setActive(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return <nav className="zl-nav zl-container" aria-label="Main navigation" ref={nav}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setActive(null); }}
    onKeyDown={e => {
      if (e.key !== "Escape") return;
      if (active !== null) { nav.current.querySelector(`[aria-controls="zl-group-${active}"]`)?.focus(); setActive(null); }
    }}>
    <Link className="zl-brand" to="/"><Squirrel />Edubits</Link>
    <div className="zl-menu">
      {menus.map((group, index) => <div key={group.name} className="zl-group">
        <button aria-expanded={active === index} aria-controls={`zl-group-${index}`} onClick={() => setActive(active === index ? null : index)}>
          {group.name}<ChevronDown size={15} />
        </button>
        <div className="zl-dropdown" id={`zl-group-${index}`} hidden={active !== index}>
          {group.links.map(item => <Link key={item.href} to={item.href}><strong>{item.label}</strong>{item.description && <small>{item.description}</small>}{item.action && <span className="zl-btn zl-primary">{item.action} <ArrowRight size={16} /></span>}</Link>)}
        </div>
      </div>)}
      <Link className="zl-support-link" to="/support" onClick={() => setActive(null)}>Support</Link>
    </div>
    <div className="zl-nav-actions">
      <button aria-label="Toggle theme" aria-pressed={dark} onClick={toggleTheme}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
      <a className="zl-btn zl-primary zl-nav-community" href={communityUrl}>Contact Us <ArrowRight size={16} /></a>
      <button className="zl-mobile-toggle" aria-label="Open menu" aria-haspopup="dialog"
        onClick={() => drawer.current.showModal()}><Menu /></button>
    </div>
    <dialog className="zl-drawer" ref={drawer} aria-labelledby="zl-drawer-title"
      onClick={event => { if (event.target === event.currentTarget) drawer.current.close(); }}>
      <div className="zl-drawer-content">
        <header><strong id="zl-drawer-title">Menu</strong>
          <button aria-label="Close menu" onClick={() => drawer.current.close()}><X /></button>
        </header>
        <div className="zl-drawer-links" onClick={event => { if (event.target.closest("a")) drawer.current.close(); }}>
          {menus.map(group => <section key={group.name}><strong>{group.name}</strong>
            {group.links.map(item => <Link key={item.href} to={item.href}>{item.label}</Link>)}</section>)}
          <Link to="/support">Support</Link>
          <a href={communityUrl}>Contact Us</a>
        </div>
      </div>
    </dialog>
  </nav>;
}

function SocialLinks() {
  return <div className="zl-social"><a href={repository} aria-label="Edubits on GitHub"><GitHubIcon /></a>
    <a href={communityUrl} aria-label="Edubits on WhatsApp"><MessageCircle size={19} /></a></div>;
}

function Statistic({ value, suffix, prefix = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, Math.max(0, now - start) / 750);
        node.textContent = prefix + Math.round(value * (1 - (1 - progress) ** 3)) + suffix;
        if (progress < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [prefix, value, suffix]);
  return <strong ref={ref}>{prefix}{value}{suffix}</strong>;
}

function PublicPage({ children }) {
  const [theme, setTheme] = useState(getTheme);
  return <div className="zl">
    <SiteNav dark={theme === "dark"} toggleTheme={() => setTheme(toggleTheme())} />
    {children}
    <HomeFooter />
  </div>;
}


export function SupportPage() {
  return <PublicPage>
    <main className="zl-container zl-support">
      <header className="zl-hero">
        <h1>Support <em>Edubits</em></h1>
        <p>Help the next student find a past paper, spot a mistake or improve a study tool.</p>
      </header>
      <div className="zl-support-grid">
        <section>
          <MessageCircle size={28} aria-hidden="true" />
          <h2>Share study material</h2>
          <p>Join the WhatsApp community to suggest a resource or flag a broken link. Include the year, subject and paper slot so we can find it.</p>
          <a className="zl-btn zl-primary" href={communityUrl}>Join the community <ArrowRight size={16} /></a>
        </section>
        <section>
          <GitHubIcon size={28} />
          <h2>Contribute on GitHub</h2>
          <p>Explore the code, propose a fix or report a bug. Tell us which tool you used, what you expected and what happened.</p>
          <a className="zl-btn zl-primary" href={repository}>View the repository <ArrowRight size={16} /></a>
        </section>
      </div>
    </main>
  </PublicPage>;
}

export default function LandingPage() {
  const [feature, setFeature] = useState(features[0]);
  const main = useRef(null);

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("zl-visible");
        observer.unobserve(entry.target);
      }
    });
    main.current.querySelectorAll(":scope > section, .zl-product").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return <PublicPage>
    <main className="zl-container" ref={main}>
      <header className="zl-hero">
        <div className="zl-hero-copy"><h1>welcome to <br />a <em>calmer</em> exam prep.</h1>
          <p><span>Find PYQs, practise for vivas and calculate your grades</span>{" "}<span>in one place.</span></p></div>
        <div className="zl-actions"><Link className="zl-btn zl-primary" to="/register">Get started <ArrowRight size={17} /></Link>
          <Link className="zl-btn" to="/login">Log in</Link></div>
        <SocialLinks />
        <ResourceShowcase />
      </header>
      <section className="zl-features">
        <h2>Your study tools</h2>
        <div className="zl-feature-grid"><div className="zl-choices">
          {features.map(item => <button key={item.id} onClick={() => setFeature(item)} aria-pressed={feature === item} aria-controls="zl-feature-preview">
            <strong>{item.eyebrow}</strong><span>{item.desc}</span></button>)}
        </div><div id="zl-feature-preview"><p className="zl-mobile-description">{feature.desc}</p>
          <StudyPreview feature={feature} />
        </div></div>
      </section>
      <section className="zl-reach"><h2>Growing with every semester</h2><div>
        <p><Statistic value={750} suffix="+" /> students using Edubits</p><p><Statistic prefix="~" value={6} suffix="K" /> visits in an average month</p><p><Statistic prefix="~" value={10} suffix="K" /> visits last end sem</p>
      </div></section>
      <section className="zl-community zl-values" aria-labelledby="core-values-title">
        <h2 id="core-values-title">Our Core Values</h2>
        <p>Every tool here exists because at some point, I personally needed it first. I released Edubits during exams because I thought it could help someone that day. I want engineering to feel a little less confusing for the next student.</p>
        <figure className="zl-founder-quote">
          <blockquote>“First make it work. Then improve it.”</blockquote>
          <figcaption>~ Md Dilshan, first user of Edubits</figcaption>
        </figure>
      </section>
      <section className="zl-community"><h2>Contact Us</h2><a className="zl-btn" href={communityUrl}><MessageCircle size={16} />Contact Us</a></section>
    </main>
  </PublicPage>;
}
