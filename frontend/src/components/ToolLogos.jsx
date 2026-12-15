function ToolMark({ size = 40, children }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="var(--coral, #F76F53)" aria-hidden="true" focusable="false">
      <path d="M26 9C-11 30 0 91 50 91c41 0 57-48 31-77C115 42 99 98 50 98 1 98-17 36 26 9Z" />
      {children}
    </svg>
  );
}

export function ResourcesLogo({ size }) {
  return (
    <ToolMark size={size}>
      {/* Tufted owl with the eyes and beak cut out of its face. */}
      <path fillRule="evenodd" d="M20 5Q35 16 50 13 65 16 80 5L76 26Q86 40 76 55 62 55 50 64 38 55 24 55 14 40 24 26Z
        M47 38a11 11 0 1 0-22 0 11 11 0 1 0 22 0
        M75 38a11 11 0 1 0-22 0 11 11 0 1 0 22 0
        M45 48Q50 44 55 48L50 56Z" />
      <circle cx="38" cy="38" r="5" />
      <circle cx="62" cy="38" r="5" />
      <path d="M16 59Q33 57 47 68V86Q34 77 23 77ZM84 59Q67 57 53 68V86Q66 77 77 77Z" />
    </ToolMark>
  );
}

export function QuizLogo({ size }) {
  return (
    <ToolMark size={size}>
      {/* The lightning flash divides the fox's brow. */}
      <path fillRule="evenodd" d="M15 4Q32 9 41 21Q50 19 59 21 68 9 85 4L79 40Q85 47 86 57 66 58 55 80Q50 86 45 80 34 58 14 57 15 47 21 40Z
        M23 15L27 34 35 26ZM77 15L73 34 65 26Z
        M50 25H61L52 39H61L42 62 48 46H39Z
        M24 44Q37 45 40 55 29 54 24 44ZM76 44Q63 45 60 55 71 54 76 44Z
        M44 70Q50 67 56 70L50 77Z" />
    </ToolMark>
  );
}

export function GpaLogo({ size }) {
  return (
    <ToolMark size={size}>
      {/* Bear wearing a mortarboard. */}
      <path d="M7 19 50 3 93 19 50 33ZM82 21H87V38L90 45H79L82 38Z" />
      <path fillRule="evenodd" d="M26 31Q50 45 74 31L74 39C85 41 86 54 78 59 79 76 65 85 50 85S21 76 22 59C13 53 15 41 26 39Z
        M40 54a4 4 0 1 0-8 0 4 4 0 1 0 8 0
        M68 54a4 4 0 1 0-8 0 4 4 0 1 0 8 0
        M35 70C35 55 65 55 65 70S35 85 35 70Z" />
      <path d="M43 66Q50 62 57 66 56 71 50 73 44 71 43 66Z" />
    </ToolMark>
  );
}

export function InternalMarksLogo({ size }) {
  return (
    <ToolMark size={size}>
      {/* Bee with a check mark between its wings. */}
      <path d="M42 23Q41 14 32 12L34 6Q46 9 47 22H53Q54 9 66 6L68 12Q59 14 58 23 67 26 68 35H32Q33 26 42 23Z" />
      <path d="M28 39C3 11 4 65 26 61ZM72 39C97 11 96 65 74 61Z" />
      <path fillRule="evenodd" d="M33 40H67Q71 54 66 65H34Q29 54 33 40Z
        M37 52L42 47 48 53 59 42 64 47 48 63Z" />
      <path d="M36 70H64Q61 77 50 85 39 77 36 70Z" />
    </ToolMark>
  );
}
