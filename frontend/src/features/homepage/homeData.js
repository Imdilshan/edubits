import { ResourcesLogo, QuizLogo, GpaLogo, InternalMarksLogo } from "../../components/ToolLogos";

export const featuredTools = [
  {
    href: "/resources",
    icon: ResourcesLogo,
    name: "Resources",
    desc: "Find past papers, notes and playlists by subject.",
    action: "Browse resources",
  },
  {
    href: "/quizzes",
    icon: QuizLogo,
    name: "QuizEngine",
    desc: "Practise by topic and review your answers.",
    action: "Explore quizzes",
  },
];

export const otherTools = [
  {
    href: "/sgpa",
    icon: GpaLogo,
    name: "GPA Calculator",
    desc: "Calculate SGPA & CGPA",
  },
  {
    href: "/internal",
    icon: InternalMarksLogo,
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
