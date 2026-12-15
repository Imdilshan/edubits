import { useEffect } from "react";
import { Link } from "react-router-dom";
import { GitHubIcon, LinkedInIcon } from "../homepage/BrandIcons";
import { TEAM, CONTRIBUTORS } from "./peopleData";
import "./team.css";

function Avatar({ src }) {
  return (
    <img src={src} alt="" width="60" height="60" referrerPolicy="no-referrer"
      onError={event => {
        const image = event.currentTarget;
        if (!image.src.endsWith("/images/default-avatar.jpg")) image.src = "/images/default-avatar.jpg";
      }} />
  );
}

export default function TeamPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <main className="team-page">
      <section>
        <h1>Team</h1>
        <ul>
          {TEAM.map(({ name, role, image, linkedin, github }) => (
            <li className="team-member" key={github}>
              <Avatar src={image} />
              <div><strong>{name}</strong><span>{role}</span></div>
              <a href={linkedin} aria-label={name + " on LinkedIn"}><LinkedInIcon /></a>
              <a href={github} aria-label={name + " on GitHub"}><GitHubIcon /></a>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Contributors</h2>
        <ul className="team-contributors">
          {CONTRIBUTORS.map(({ name, github }) => {
            const profile = "https://github.com/" + github;
            return (
              <li key={github}>
                <a href={profile} aria-label={name + " on GitHub"}>
                  <Avatar src={profile + ".png?size=120"} />
                  {name}
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      <footer><Link to="/">Home</Link><Link to="/about#our-story">Our Story</Link></footer>
    </main>
  );
}
