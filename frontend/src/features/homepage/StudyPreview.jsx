import "./studyPreview.css";

const screens = import.meta.glob("./screens/*.webp", { eager: true, import: "default" });
const previews = {
  resources: { height: 844, alt: "Resources organised into four illustrated year cards" },
  quizzes: { height: 986, alt: "QuizEngine topic search, progress and available viva quizzes" },
  sgpa: { height: 1338, alt: "SGPA Calculator showing three example subjects and an SGPA of 8.10" },
  internal: { height: 1716, alt: "Internal Marks Calculator showing hybrid theory and practical assessments" },
};

export function Squirrel() {
  return <img className="zl-squirrel" src="/images/edubits-squirrel.svg" alt="" width="32" height="32" />;
}

export function StudyPreview({ feature, hero = false }) {
  const id = feature.id;
  const { height, alt } = previews[id];
  const small = screens[`./screens/${id}-800.webp`];
  const large = screens[`./screens/${id}-1600.webp`];

  return (
    <div className={hero ? "zl-stage zl-product" : "zl-stage"}>
      <a key={id} href={large} target="_blank" rel="noopener noreferrer"
        aria-label={`View full-size ${feature.eyebrow} screenshot in a new tab`}>
        <img src={large} srcSet={`${small} 800w, ${large} 1600w`}
          sizes={hero ? "(max-width: 1200px) 94vw, 1100px" : "(max-width: 960px) 94vw, 720px"}
          width="1600" height={height} alt={alt} loading={hero ? "eager" : "lazy"} />
      </a>
    </div>
  );
}
