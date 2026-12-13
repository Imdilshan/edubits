import { useEffect, useRef, useState } from "react";
import { API_URL } from "../../config/api";
import { ChevronRight, Sparkles, BookOpen, Zap, Calculator, Target } from "lucide-react";
import "./OnboardingModal.css";

const STEPS = [
  {
    id: "welcome",
    title: "Welcome to Edubits!",
    subtitle: "Take a quick tour of your study tools.",
    illustration: <Sparkles size={64} className="onboarding-icon" />,
    cta: "Get Started",
  },
  {
    id: "resources",
    title: "Study resources",
    subtitle: "Find past papers, solutions, notes and playlists by subject.",
    illustration: <BookOpen size={64} className="onboarding-icon" />,
    cta: "Next",
  },
  {
    id: "quiz",
    title: "QuizEngine",
    subtitle: "Practise timed questions by topic and review your answers.",
    illustration: <Zap size={64} className="onboarding-icon" />,
    cta: "Next",
  },
  {
    id: "calculators",
    title: "Grade Calculators",
    subtitle: "Calculate your SGPA, CGPA and internal marks.",
    illustration: <Calculator size={64} className="onboarding-icon" />,
    cta: "Next",
  },
  {
    id: "goals",
    title: "Set Your Target",
    subtitle: "See what SGPA you need this semester to reach your target CGPA.",
    illustration: <Target size={64} className="onboarding-icon" />,
    cta: "Enter Edubits",
  },
];

export default function OnboardingModal({ isOpen, onClose }) {
  if (!isOpen) return null;
  return <OnboardingFlow onClose={onClose} />;
}

function OnboardingFlow({ onClose }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  const step = STEPS[currentStep];
  const isLastStep = currentStep === STEPS.length - 1;

  const handleNext = async () => {
    if (saving) return;
    if (!isLastStep) {
      setCurrentStep((prev) => prev + 1);
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(`${API_URL}/auth/onboarding/complete`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) console.error("Failed to complete onboarding");
    } catch {
      console.error("Failed to complete onboarding");
    }
    onClose(false);
  };

  return (
    <dialog
      ref={dialog}
      className="onboarding-modal"
      aria-labelledby="tour-title"
      onCancel={() => onClose(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose(false);
      }}
    >
      <div className="onboarding-panel">
        <header>
          <span>Step {currentStep + 1} of {STEPS.length}</span>
          <button type="button" onClick={() => onClose(false)}>Skip</button>
        </header>
        <div className="onboarding-progress" aria-hidden="true">
          {STEPS.map(({ id }, index) => (
            <span key={id} className={index <= currentStep ? "completed" : ""} />
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className="onboarding-illustration" key={step.id} aria-hidden="true">
            {step.illustration}
          </div>
          <h2 id="tour-title">{step.title}</h2>
          <p>{step.subtitle}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleNext} disabled={saving}>
          {saving ? "Saving…" : step.cta}
          {!isLastStep && <ChevronRight size={18} />}
        </button>
      </div>
    </dialog>
  );
}
