const coral = "var(--coral)";
const cube = <path d="M0 -9 9 -4V6L0 11 -9 6V-4ZM-9 -4 0 1 9 -4M0 1V11" />;

const marks = [
  [/html/, <>
    <path d="M5 6H43L39 39 24 44 9 39Z" />
    <path stroke={coral} d="M18 17 12 23 18 29M30 17 36 23 30 29M26 14 22 32" />
  </>],
  [/css/, <>
    <path d="M6 6H42L38 39 24 44 10 39Z" />
    <path stroke={coral} strokeWidth="4.5" d="M15 14H33L31 31 24 34 17 31 16.5 28M19 22H32" />
  </>],
  [/javascript|^js$/, <>
    <rect x="4" y="4" width="40" height="40" rx="9" />
    <path stroke={coral} strokeWidth="4" d="M19 17V31C19 38 10 37 10 32M36 20C34 15 25 16 25 21S36 25 36 31 26 38 24 32" />
  </>],
  [/react/, <>
    {[0,60,120].map(angle => <ellipse key={angle} cx="24" cy="24" rx="21" ry="8" transform={`rotate(${angle} 24 24)`} strokeWidth="2.6" />)}
    <circle cx="24" cy="24" r="4.5" stroke="none" fill={coral} />
  </>],
  [/java/, <>
    <path d="M6 21H34V27Q34 38 23 38H17Q6 38 6 27ZM34 22H38C46 22 45 33 34 33M5 43H39" />
    <path stroke={coral} d="M17 15C8 8 24 9 19 3M26 16C20 11 31 11 28 6" />
  </>],
  [/daa|algorithm/, <>
    <path d="M24 13V19H9V28M24 19H39V28M9 31 19 39" />
    <g fill={coral} stroke="none">
      <circle cx="24" cy="8" r="6"/><circle cx="9" cy="29" r="6"/>
      <circle cx="39" cy="29" r="6"/><circle cx="23" cy="40" r="6"/>
    </g>
  </>],
  [/mobile|^mad$/, <>
    <rect x="10" y="3" width="28" height="42" rx="6" />
    <path d="M20 9H28M23 39H25" />
    <path stroke={coral} d="M20 18 15 23 20 28M28 18 33 23 28 28" />
  </>],
  [/blockchain/, <>
    <g transform="translate(24 12)" stroke={coral}>{cube}</g>
    <g transform="translate(13 31)">{cube}</g>
    <g transform="translate(35 31)">{cube}</g>
  </>],
  [/big\s*data/, <>
    <ellipse cx="24" cy="10" rx="17" ry="6" />
    <path d="M7 10V37C7 45 41 45 41 37V10" />
    <path stroke={coral} d="M8 19C8 27 40 27 40 19M8 28C8 36 40 36 40 28" />
  </>],
  [/cyber/, <>
    <path d="M24 3Q32 9 42 10C42 30 36 38 24 45 12 38 6 30 6 10Q16 9 24 3Z" />
    <path fill={coral} stroke="none" d="M21 25a6 6 0 1 1 6 0L29 33H19Z" />
  </>],
];

export function getTopicIcon(name, size = 25) {
  const mark = marks.find(([pattern]) => pattern.test(name?.trim().toLowerCase()))?.[1];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="var(--ink)"
      strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {mark ?? <path d="M4 8Q15 5 24 12Q33 5 44 8V38Q33 35 24 42Q15 35 4 38ZM24 12V42" />}
    </svg>
  );
}
