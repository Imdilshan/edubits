import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { LinkedInIcon, WhatsAppIcon } from "./BrandIcons";
import { communityUrl } from "./homeData";
import "./homeFooter.css";

const repository = "https://github.com/Imdilshan/edubits";
const linkedin = "https://www.linkedin.com/in/mddilshan/";

export default function HomeFooter() {
  return (
    <footer className="ed-footer">
      <div className="ed-footer-inner">
        <h2><Link to="/">Edubits</Link></h2>
        <p>Find PYQs, practise for vivas and calculate your grades.</p>
        <div className="ed-footer-columns">
          <div>
            <h3>Follow Us</h3>
            <div className="ed-footer-social">
              <a href={linkedin} aria-label="Md Dilshan on LinkedIn">
                <LinkedInIcon aria-hidden="true" />
              </a>
              <a href={communityUrl} aria-label="Join Edubits on WhatsApp">
                <WhatsAppIcon aria-hidden="true" />
              </a>
            </div>
            <h3>About Us</h3>
            <nav className="ed-footer-about" aria-label="About Us">
              <Link to="/about#our-story">Our Story</Link>
              <Link to="/team">Team &amp; Contributors</Link>
            </nav>
          </div>
          <nav aria-label="Get started">
            <h3>Get Started</h3>
            <Link to="/resources">Resources</Link>
            <Link to="/quizzes">QuizEngine</Link>
            <Link to="/sgpa">SGPA</Link>
            <Link to="/internal">Internals</Link>
          </nav>
          <nav aria-label="Get help">
            <h3>Get Help</h3>
            <a href={communityUrl}>Contact Us</a>
            <Link to="/support">Support</Link>
            <a href={repository + "/issues"}>GitHub</a>
          </nav>
        </div>
        <p className="ed-footer-credit">Made with <Heart size={17} fill="currentColor" aria-label="love" role="img" /> by the <Link to="/team">Edubits Team</Link></p>
      </div>
      <img className="ed-footer-mark" src="/images/edubits-squirrel.svg" alt="" />
    </footer>
  );
}
