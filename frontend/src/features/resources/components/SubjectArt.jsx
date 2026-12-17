import {
  Atom, Binary, BookOpen, Boxes, Braces, BrainCircuit, ChartNoAxesCombined,
  CircuitBoard, CodeXml, Coffee, Cpu, Database, Dna, FolderGit2, GitBranch,
  Globe, Layers3, MonitorCog, Network, ShieldCheck, Workflow,
} from "lucide-react";

const symbols = {
  "Digital Electronics": CircuitBoard,
  "Engineering Physics": Atom,
  LTPS: BrainCircuit,
  Biology: Dna,
  COA: Cpu,
  DBMS: Database,
  ADSA: Network,
  Java: Coffee,
  "Software Engineering": GitBranch,
  "Operating System": MonitorCog,
  "Project Based Learning in Java (PBLJ)": FolderGit2,
  "Computer Networks": Globe,
  "Web Development Fundamentals": CodeXml,
  "Business Analytics": ChartNoAxesCombined,
  "Ethical Hacking": ShieldCheck,
  "OOPS Using Java": Boxes,
  "Machine Learning": Workflow,
  "C Programming": Braces,
  "Computer Fundamentals": Binary,
  "Data Structures": Layers3,
};

const coral = "var(--coral)";
const paper = "var(--paper)";

function Diagram({ label }) {
  switch (label) {
    case "Mathematics-I":
      return <>
        <path d="M-33 28H34M-26 34V-32M-31-26L-26-32-21-26M28 23L34 28 28 33"/>
        <path d="M-18 21Q-1-64 29-11" stroke={coral} strokeWidth="5"/>
        <path d="M-15-2 22-30"/>
        <circle cx="1" cy="-14" r="4" fill={paper}/>
      </>;
    case "Mathematics-II":
      return <>
        <path d="M-34 0H34M0-30V30" strokeDasharray="3 5"/>
        <path d="M-34 0Q-17 47 0 0T34 0" stroke={coral} strokeWidth="5"/>
        <path d="M-34 0Q-17-47 0 0T34 0"/>
      </>;
    case "Basic Data Structures in C++":
      return <>
        <path d="M-32-4V28H32V-4"/>
        {[-1, 10, 21].map(y => <rect key={y} x="-24" y={y-5} width="48" height="6" rx="3" fill={y === -1 ? coral : "currentColor"} stroke="none"/>)}
        <path d="M-12-29a9 9 0 1 0 0 14M-4-22H8M2-28V-16M15-22H27M21-28V-16"/>
      </>;
    case "Semiconductor Physics":
      return <>
        <path d="M-35 0H-14M14 0H35M14-19V19"/>
        <path d="M-14-19 14 0-14 19Z" fill={coral}/>
        <path d="M-4-20 7-31M0-31H7V-24M19-12 30-23M23-23H30V-16" stroke={coral}/>
      </>;
    case "Discrete Mathematics":
      return <>
        <path d="M0-30 31-9 19 27H-19L-31-9ZM-31-9H31L-19 27 0-30 19 27Z" strokeWidth="2.5"/>
        {[[0,-30],[31,-9],[19,27],[-19,27],[-31,-9]].map(([x,y]) =>
          <circle key={x} cx={x} cy={y} r="6" fill={coral} stroke={paper} strokeWidth="2"/>)}
      </>;
    case "Design and Analysis of Algorithms (DAA)":
      return <>
        <path d="M-31-20H3M-4-27 3-20-4-13" stroke={coral}/>
        {[14,26,42,60].map((h,i) =>
          <rect key={h} x={i*17-31} y={30-h} width="11" height={h} rx="4" fill={i===3 ? coral : "currentColor"} stroke="none"/>)}
      </>;
    case "Probability & Statistics":
      return <>
        <path d="M-36 20C-7 20-18-26 0-26S7 20 36 20" stroke={coral} strokeWidth="5"/>
        <path d="M0-16V20" strokeDasharray="3 6"/>
        <path d="M-37 21H37M-20 21V27M0 21V27M20 21V27"/>
      </>;
    default: {
      const Icon = symbols[label] ?? BookOpen;
      return <Icon x="-35" y="-35" width="70" height="70" strokeWidth={1.45} />;
    }
  }
}

export default function SubjectArt({ label }) {
  return (
    <svg className="subject-art" viewBox="0 0 240 144" fill="none" aria-hidden="true">
      <g transform="translate(120 72)">
        <circle r="56" fill={coral} opacity=".12"/>
        <ellipse rx="94" ry="38" transform="rotate(-17)" stroke="currentColor" opacity=".27" strokeDasharray="3 5"/>
        <circle r="46" fill={paper} />
        <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <Diagram label={label} />
        </g>
        <g fill={coral}>
          <circle cx="-79" cy="40" r="5"/>
          <circle cx="83" cy="-39" r="4"/>
          <path d="M-73-39Q-72-28-62-28Q-72-27-73-17Q-74-27-84-28Q-74-29-73-39Z"/>
          <path d="M73 15Q74 23 82 24Q74 25 73 33Q72 25 64 24Q72 23 73 15Z"/>
        </g>
      </g>
    </svg>
  );
}
