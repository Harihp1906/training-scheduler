// Original illustrated emblems for course covers (not official logos).
// Each is a 100x100 SVG picture shown on the right side of a cover.

const Hex = ({ fill, shade, label, size = 34 }) => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id={`hex-${label}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={fill} />
        <stop offset="1" stopColor={shade} />
      </linearGradient>
    </defs>
    <polygon points="50,4 92,27 92,73 50,96 8,73 8,27" fill={`url(#hex-${label})`} />
    <polygon points="50,4 92,27 50,50 8,27" fill="#fff" opacity="0.12" />
    <text x="50" y="50" dy="0.36em" textAnchor="middle" fontFamily="Poppins, sans-serif"
      fontWeight="700" fontSize={size} fill="#fff">{label}</text>
  </svg>
);

const EMBLEMS = {
  python: (
    <svg viewBox="0 0 100 100">
      <defs>
        <linearGradient id="py-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4b8bbe" />
          <stop offset="1" stopColor="#306998" />
        </linearGradient>
        <linearGradient id="py-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe873" />
          <stop offset="1" stopColor="#ffd43b" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="88" height="88" rx="22" fill="url(#py-a)" />
      <path d="M94 50 V72 Q94 94 72 94 H50 Z" fill="url(#py-b)" />
      <text x="50" y="47" textAnchor="middle" fontFamily="Consolas, monospace" fontSize="15" fill="#ffd43b">&gt;&gt;&gt;</text>
      <text x="50" y="72" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="30" fill="#fff">Py</text>
    </svg>
  ),
  java: (
    <svg viewBox="0 0 100 100">
      <g className="emblem-steam" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9">
        <path d="M36 30 q-6 -8 0 -16 q6 -8 0 -16" />
        <path d="M50 30 q-6 -8 0 -16 q6 -8 0 -16" />
        <path d="M64 30 q-6 -8 0 -16 q6 -8 0 -16" />
      </g>
      <path d="M18 38 H78 V64 Q78 86 56 86 H40 Q18 86 18 64 Z" fill="#fff" />
      <path d="M78 44 H84 Q94 44 94 56 Q94 68 82 68 H77" fill="none" stroke="#fff" strokeWidth="6" />
      <rect x="18" y="38" width="60" height="8" fill="#ffd8a8" />
      <ellipse cx="48" cy="92" rx="38" ry="5" fill="#000" opacity="0.15" />
      <text x="48" y="74" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="18" fill="#e76f00">Java</text>
    </svg>
  ),
  c: <Hex fill="#5c6bc0" shade="#1a237e" label="C" size={46} />,
  cpp: <Hex fill="#2f81c7" shade="#00427a" label="C++" size={30} />,
  csharp: <Hex fill="#a55cd6" shade="#4a1a7a" label="C#" size={36} />,
  web: (
    <svg viewBox="0 0 100 100">
      <rect x="6" y="6" width="88" height="88" rx="22" fill="#fff" />
      <text x="50" y="50" dy="0.36em" textAnchor="middle" fontFamily="Consolas, monospace" fontWeight="700" fontSize="34" fill="#ea580c">&lt;/&gt;</text>
    </svg>
  ),
  sql: (
    <svg viewBox="0 0 100 100">
      {[62, 40, 18].map((y, i) => (
        <g key={y}>
          <path d={`M16 ${y} V${y + 16} Q50 ${y + 30} 84 ${y + 16} V${y}`} fill={i === 2 ? '#ffffff' : '#d1fae5'} />
          <ellipse cx="50" cy={y} rx="34" ry="11" fill={i === 2 ? '#a7f3d0' : '#ffffff'} />
        </g>
      ))}
      <circle cx="74" cy="80" r="4" fill="#118a7e" />
    </svg>
  ),
  data: (
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="42" fill="#fff" />
      <path d="M50 50 L50 8 A42 42 0 0 1 89 62 Z" fill="#a78bfa" />
      <path d="M50 50 L89 62 A42 42 0 0 1 30 87 Z" fill="#fde68a" />
      <circle cx="50" cy="50" r="16" fill="#6d28d9" />
      <text x="50" y="50" dy="0.36em" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="12" fill="#fff">AI</text>
    </svg>
  ),
  default: (
    <svg viewBox="0 0 100 100">
      <polygon points="50,18 94,38 50,58 6,38" fill="#fff" />
      <path d="M26 48 V66 Q50 82 74 66 V48 L50 59 Z" fill="#b7e4c7" />
      <path d="M88 41 V66" stroke="#fff" strokeWidth="4" />
      <circle cx="88" cy="70" r="5" fill="#ffd43b" />
    </svg>
  ),
};

const CourseEmblem = ({ name }) => {
  const art = EMBLEMS[name];
  if (!art) return null;
  return <div className={`cover-emblem emblem-${name}`}>{art}</div>;
};

export default CourseEmblem;
