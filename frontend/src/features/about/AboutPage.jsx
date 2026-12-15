import { useEffect } from "react";
import { Sparkles, Lightbulb, GitBranch } from "lucide-react";
import { useLocation } from "react-router-dom";
import ProductPreview from "../homepage/ProductPreview";
import { GitHubIcon } from "../homepage/BrandIcons";
import "./about.css";

export default function AboutPage() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash !== "#our-story") return;
    const story = document.getElementById("our-story");
    story?.focus({ preventScroll: true });
    story?.scrollIntoView({ block: "start" });
  }, [hash]);

  return (
    <main className="about-page" id="our-story" tabIndex={-1} aria-label="Our Story">
      <article>
        <header><h1>Our Story</h1></header>
        <section>
          <h2><Sparkles aria-hidden="true" /> Backstory</h2>
          <p>I still remember the night our Semester 1 results were released.</p>
          <p>The college website crashed… like it <strong className="about-emphasis">ALWAYS</strong> does during results. After hours of refreshing pages and waiting, the result finally opened. But there was still no SGPA, just marks and grades scattered across a table. The calculator websites students were sharing around had crashed too.</p>
          <p>That night stayed with me. Not because calculating SGPA was difficult, but because everything around engineering always felt unnecessarily confusing. No proper tools. No organized resources. No clarity.</p>
        </section>

        <section>
          <h2><Lightbulb aria-hidden="true" /> The Implementation</h2>
          <p>So during my second semester break, I made a simple static SGPA + CGPA calculator for myself. Nothing serious. Just something that worked.</p>
          <p>I shared it with a few friends, they shared it with others, and I moved on. I hadn’t even added analytics back then. Later, during fourth semester — before Edubits was officially launched — I found out through conversations with friends that the calculator had quietly spread far beyond my circle. Their friends were using it and sharing it.</p>
          <p>The same thing happened with the Internal Marks Calculator I built during third semester. Back then, proper tools for calculating hybrid, theory, and practical internals simply didn’t exist.</p>
          <p>And slowly, one tool became many.<br />Every tool here exists because at some point, I personally needed it first.</p>
          <p>During fourth semester (in the middle of EST exams) everything was finally integrated and deployed publicly.</p>
          <p>I originally wanted to release it after exams.<br />But I thought maybe it could help someone immediately.</p>
          <p>And somewhere during that time, I received messages from students saying the playlists, PYQs, and resources genuinely helped them during exams — one of them while admitted in a hospital.</p>
          <p>That was probably the moment Edubits started feeling bigger than just a personal project.</p>
        </section>

        <ProductPreview sizes="(max-width: 1060px) 96vw, 1000px" alt="Edubits Resources section" />

        <section>
          <h2><GitBranch aria-hidden="true" /> The Future</h2>
          <p>Today, hundreds of students use Edubits, and it’s still evolving slowly.</p>
          <p>I believe in:</p>
          <blockquote>“First make it work. Then improve it.”</blockquote>
          <p>So yes, there’s still a lot left to refine. Better systems. Better collaboration. More features. More ways students can help other students instead of struggling alone.</p>
          <p>Because engineering already feels difficult enough.<br />And maybe Edubits can make it feel a little less confusing for the next student.</p>
          <p className="about-signature">— Md Dilshan<br /><small>First user of Edubits.</small></p>
        </section>

        <footer>
          <GitHubIcon size={21} aria-hidden="true" />
          <p>If you find Edubits helpful, please <a href="https://github.com/Imdilshan/edubits">star the repo on GitHub</a>.</p>
        </footer>
      </article>
    </main>
  );
}
