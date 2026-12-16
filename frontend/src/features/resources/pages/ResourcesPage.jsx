import { ResourcesLogo } from "../../../components/ToolLogos";
import { Link } from "react-router-dom";
import firstYear from "../artwork/1st.svg";
import secondYear from "../artwork/2nd.svg";
import thirdYear from "../artwork/3rd.svg";
import fourthYear from "../artwork/4th.svg";
import "./Resources.css";
import "./ResourcesHome.css";

const YEAR_ORDER = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const YEAR_IMAGES = {
  "1st Year": firstYear,
  "2nd Year": secondYear,
  "3rd Year": thirdYear,
  "4th Year": fourthYear,
};

export default function ResourcesPage() {
  return (
    <div className="res-home">

      <header className="res-home-header">
        <h1 className="res-home-title">
          <ResourcesLogo />
          <span className="res-home-title-text">Resources</span>
        </h1>
      </header>

      <div className="res-home-grid">
        {YEAR_ORDER.map((year, i) => (
          <Link
            key={year}
            to={`/resources/${encodeURIComponent(year)}`}
            className="res-thumb-card"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="res-thumb-img-wrap">
              <img src={YEAR_IMAGES[year]} alt={year} className="res-thumb-img" />
            </div>
            <div className="res-thumb-title">{year}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
