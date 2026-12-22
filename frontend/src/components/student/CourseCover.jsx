import { getCourseCover } from '../../data/courseCovers';
import CourseEmblem from './CourseEmblem.jsx';
import '../styles/student/CourseCover.css';

// Tiny syntax highlighter: strings, comments, keywords, numbers and tags.
const TOKEN_RE = /("[^"]*"|'[^']*'|`[^`]*`|#include|#.*$|\/\/.*$|--.*$|<\/?[A-Za-z][\w-]*|\b(?:def|return|for|in|print|import|as|class|static|void|public|int|var|const|function|if|else|SELECT|FROM|WHERE|ORDER|BY|DESC|std|new)\b|\b\d+\b)/g;

const classify = (tok) => {
  if (/^["'`]/.test(tok)) return 'tok-str';
  if (tok === '#include') return 'tok-kw';
  if (/^(#|\/\/|--)/.test(tok)) return 'tok-com';
  if (/^<\/?/.test(tok)) return 'tok-tag';
  if (/^\d+$/.test(tok)) return 'tok-num';
  return 'tok-kw';
};

const highlight = (line) => {
  const parts = [];
  let last = 0;
  line.replace(TOKEN_RE, (tok, _g, offset) => {
    if (offset > last) parts.push(line.slice(last, offset));
    parts.push(<span className={classify(tok)} key={offset}>{tok}</span>);
    last = offset + tok.length;
    return tok;
  });
  if (last < line.length) parts.push(line.slice(last));
  return parts;
};

const CodeWindow = ({ theme }) => (
  <div className="cover-window">
    <div className="cover-window-bar">
      <span className="dot dot-r" />
      <span className="dot dot-y" />
      <span className="dot dot-g" />
      <span className="cover-file">{theme.file}</span>
    </div>
    <pre className="cover-code">
      {theme.code.map((line, i) => (
        <div className="cover-line" key={i}>
          <span className="cover-ln">{i + 1}</span>
          <span>{highlight(line)}</span>
        </div>
      ))}
      <span className="cover-caret" />
    </pre>
  </div>
);

const Terminal = ({ theme }) => (
  <div className="cover-window cover-terminal">
    <div className="cover-window-bar">
      <span className="dot dot-r" />
      <span className="dot dot-y" />
      <span className="dot dot-g" />
      <span className="cover-file">{theme.file}</span>
    </div>
    <pre className="cover-code">
      {theme.terminal.map(([prompt, text], i) => (
        <div className={`term-line ${prompt ? '' : 'term-out'}`} key={i} style={{ animationDelay: `${0.2 + i * 0.25}s` }}>
          {prompt && <span className="term-prompt">{prompt}</span>}{text}
        </div>
      ))}
      <span className="term-prompt">$ </span><span className="cover-caret cover-caret--inline" />
    </pre>
  </div>
);

const Uml = ({ theme }) => {
  const [parent, ...children] = theme.classes;
  const box = (c, extra = '') => (
    <div className={`uml-box ${extra}`} key={c.name}>
      <div className="uml-name">{c.name}</div>
      {c.fields.map(f => <div className="uml-field" key={f}>{f}</div>)}
    </div>
  );
  return (
    <div className="cover-uml">
      {box(parent, 'uml-parent')}
      <svg className="uml-lines" viewBox="0 0 200 30" preserveAspectRatio="none">
        <path d="M100 0 V12 M50 12 H150 M50 12 V30 M150 12 V30" />
      </svg>
      <div className="uml-children">{children.map(c => box(c))}</div>
    </div>
  );
};

const Browser = ({ theme }) => (
  <div className="cover-window cover-browser">
    <div className="cover-window-bar">
      <span className="dot dot-r" />
      <span className="dot dot-y" />
      <span className="dot dot-g" />
      <span className="browser-url">🔒 {theme.url}</span>
    </div>
    <div className="browser-page">
      <div className="bp-nav"><span /><span /><span /></div>
      <div className="bp-hero">
        <div className="bp-title" />
        <div className="bp-sub" />
        <div className="bp-btn">Start</div>
      </div>
      <div className="bp-cards"><span /><span /><span /></div>
    </div>
  </div>
);

const Atom = ({ theme }) => (
  <div className="cover-atom">
    <div className="atom">
      <span className="atom-core" />
      <span className="atom-orbit o1" />
      <span className="atom-orbit o2" />
      <span className="atom-orbit o3" />
    </div>
    {theme.chips.map((c, i) => (
      <span className={`atom-chip ac-${i + 1}`} key={c}>{c}</span>
    ))}
  </div>
);

const Table = ({ theme }) => (
  <div className="cover-window cover-table">
    <div className="cover-window-bar">
      <span className="dot dot-r" />
      <span className="dot dot-y" />
      <span className="dot dot-g" />
      <span className="cover-file">SELECT * FROM results;</span>
    </div>
    <table>
      <thead>
        <tr>{theme.columns.map(c => <th key={c}>{c}</th>)}</tr>
      </thead>
      <tbody>
        {theme.rows.map((r, i) => (
          <tr key={i} className={i === 0 ? 'row-hit' : ''}>
            {r.map((v, j) => <td key={j}>{v}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Chart = ({ theme }) => (
  <div className="cover-chart">
    <div className="chart-bars">
      {theme.bars.map((h, i) => (
        <span className="chart-bar" key={i} style={{ '--h': `${h}%`, animationDelay: `${i * 0.08}s` }} />
      ))}
    </div>
    <svg className="chart-line" viewBox="0 0 100 40" preserveAspectRatio="none">
      <polyline points="0,32 20,24 40,27 60,12 80,16 100,4" />
    </svg>
  </div>
);

const Checklist = ({ theme }) => (
  <div className="cover-window cover-checklist">
    {theme.code.slice(1).map((item, i) => (
      <div className="cover-check-item" key={i}>
        <span className={`cover-check-box ${i < 2 ? 'checked' : ''}`}>{i < 2 ? '✓' : ''}</span>
        {item.replace(/^- /, '')}
      </div>
    ))}
  </div>
);

const VARIANTS = {
  code: CodeWindow,
  terminal: Terminal,
  uml: Uml,
  browser: Browser,
  atom: Atom,
  table: Table,
  chart: Chart,
  checklist: Checklist,
};

const CourseCover = ({ course, size = 'card' }) => {
  const theme = getCourseCover(course);
  const variant = theme.variant || 'code';
  const Art = VARIANTS[variant] || CodeWindow;
  // React's atom is already a picture; every other cover gets a side emblem.
  const showEmblem = variant !== 'atom';

  return (
    <div
      className={`course-cover course-cover--${size} cover-v-${variant} ${showEmblem ? 'cover-split' : ''}`}
      style={{ '--cover-from': theme.from, '--cover-to': theme.to, '--cover-accent': theme.accent }}
      aria-hidden="true"
    >
      <span className="cover-orb cover-orb-1" />
      <span className="cover-orb cover-orb-2" />
      <span className="cover-grid" />

      <span className="cover-tag">{theme.tag}</span>

      <div className="cover-art">
        <Art theme={theme} />
      </div>
      {showEmblem && <CourseEmblem name={theme.key} />}
    </div>
  );
};

export default CourseCover;
