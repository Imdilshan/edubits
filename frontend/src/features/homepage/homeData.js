import { Layers, BrainCircuit, GraduationCap, ClipboardList } from "lucide-react";

export const featuredTools = [
  {
    href: "/resources",
    icon: Layers,
    name: "Resources",
    desc: "Notes, PYQs & Playlists",
  },
  {
    href: "/quizzes",
    icon: BrainCircuit,
    name: "QuizEngine",
    desc: "Topic-wise practice and review",
  },
];

export const otherTools = [
  {
    href: "/sgpa",
    icon: GraduationCap,
    name: "GPA Calculator",
    desc: "Calculate SGPA & CGPA",
  },
  {
    href: "/internal",
    icon: ClipboardList,
    name: "Internal Marks Calculator",
    desc: "Calculate internal marks for each subject",
  },
];

export const features = [
  {
    id: "resources",
    href: "/resources",
    eyebrow: "Resources",
    desc: "Previous year papers with and without solutions, plus notes and playlists, sorted by year and subject.",
  },
  {
    id: "quizzes",
    href: "/quizzes",
    eyebrow: "QuizEngine",
    desc: "Take quizzes by topic, review your results and history, and see where you rank on the leaderboard.",
  },
  {
    id: "sgpa",
    eyebrow: "SGPA Calculator",
    desc: "Enter each subject’s credits and grade to calculate your SGPA.",
    href: "/sgpa",
  },
  {
    id: "internal",
    eyebrow: "Internal Marks Calculator",
    desc: "Choose your course type and enter your assessment scores.",
    href: "/internal",
  },
];

export const communityUrl = "https://chat.whatsapp.com/FuB9zkdRlqbEfnlodUoqZA?mode=gi_t";
