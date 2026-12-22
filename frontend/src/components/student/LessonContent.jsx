import { Fragment } from 'react';

// Renders lesson text written in a tiny markdown-like format:
//   ## Heading            ### Sub heading
//   - bullet item         1. numbered item
//   > Note text           (shown as a highlighted note box)
//   ```python ... ```     (shown as an "Example" box with a copy button)
//   ```output ... ```     (shown as the result of running the example)
//   inline `code` and **bold**

const KEYWORDS = new Set((
  'def return if elif else for while in not and or import from as class try except finally with lambda pass break continue True False None print ' +
  'int float char double void long short unsigned const struct union typedef sizeof static include define main printf scanf malloc free NULL ' +
  'public private protected new extends implements interface abstract final this super throws throw catch package boolean String System var let function async await export default switch case do ' +
  'namespace using std cout cin endl template typename virtual override auto vector map set bool true false nullptr delete ' +
  'SELECT FROM WHERE INSERT INTO VALUES UPDATE DELETE CREATE TABLE PRIMARY KEY FOREIGN REFERENCES JOIN INNER LEFT RIGHT ON GROUP BY ORDER HAVING COUNT SUM AVG MAX MIN AND OR NOT NULL INDEX AS DISTINCT LIMIT IN SET DESC ASC VARCHAR INT DECIMAL DATE'
).split(' '));

const TOKEN_RE = /(\/\/.*|#(?!include|define).*|--.*|\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\b\d+(?:\.\d+)?\b|#include|#define|\b[A-Za-z_]\w*\b|<\/?[a-zA-Z][\w-]*|\/?>)/g;

function highlight(code, lang) {
  if (lang === 'output' || lang === 'text') return code;
  const out = [];
  let last = 0;
  let m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    const t = m[0];
    if (m.index > last) out.push(code.slice(last, m.index));
    let cls = null;
    if (/^(\/\/|\/\*)/.test(t) || (t.startsWith('#') && lang === 'python') || (t.startsWith('--') && lang === 'sql')) cls = 'tk-com';
    else if (t.startsWith('#') && !/^#(include|define)/.test(t)) cls = null;
    else if (/^["'`]/.test(t)) cls = 'tk-str';
    else if (/^\d/.test(t)) cls = 'tk-num';
    else if (/^<\/?[a-zA-Z]/.test(t) || /^\/?>$/.test(t)) cls = lang === 'html' ? 'tk-tag' : null;
    else if (KEYWORDS.has(t) || /^#(include|define)/.test(t)) cls = 'tk-kw';
    else if (code[m.index + t.length] === '(') cls = 'tk-fn';
    out.push(cls ? <span key={m.index} className={cls}>{t}</span> : t);
    last = m.index + t.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

function inline(text) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('`') && p.endsWith('`') && p.length > 1) return <code key={i}>{p.slice(1, -1)}</code>;
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

function parse(source) {
  const lines = source.replace(/^\n+|\s+$/g, '').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim() || 'text';
      const body = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) body.push(lines[i++]);
      i++;
      blocks.push({ type: 'code', lang, text: body.join('\n') });
    } else if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.slice(4) }); i++;
    } else if (line.startsWith('## ')) {
      blocks.push({ type: 'h2', text: line.slice(3) }); i++;
    } else if (line.startsWith('> ')) {
      const body = [];
      while (i < lines.length && lines[i].startsWith('> ')) body.push(lines[i++].slice(2));
      blocks.push({ type: 'note', text: body.join(' ') });
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ''));
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
    } else if (line.trim() === '') {
      i++;
    } else {
      const body = [];
      while (i < lines.length && lines[i].trim() !== '' && !/^(```|## |### |> |- |\d+\. )/.test(lines[i])) body.push(lines[i++]);
      blocks.push({ type: 'p', text: body.join(' ') });
    }
  }
  return blocks;
}

const LANG_LABEL = { python: 'Python', c: 'C', java: 'Java', cpp: 'C++', html: 'HTML', css: 'CSS', js: 'JavaScript', jsx: 'React (JSX)', sql: 'SQL', bash: 'Terminal' };

const CodeBox = ({ lang, text }) => {
  const isOutput = lang === 'output';
  const copy = () => navigator.clipboard?.writeText(text);
  return (
    <div className={`lesson-code ${isOutput ? 'is-output' : ''}`}>
      <div className="lesson-code-head">
        <span>{isOutput ? 'Output' : `Example${LANG_LABEL[lang] ? ` · ${LANG_LABEL[lang]}` : ''}`}</span>
        {!isOutput && <button type="button" onClick={copy}>Copy</button>}
      </div>
      <pre><code>{highlight(text, lang)}</code></pre>
    </div>
  );
};

const LessonContent = ({ source }) => (
  <div className="lesson-body">
    {parse(source).map((b, i) => {
      const style = { animationDelay: `${Math.min(i, 8) * 60}ms` };
      switch (b.type) {
        case 'h2': return <h2 key={i} style={style}>{inline(b.text)}</h2>;
        case 'h3': return <h3 key={i} style={style}>{inline(b.text)}</h3>;
        case 'note': return <div key={i} className="lesson-note" style={style}><strong>Note:</strong> {inline(b.text)}</div>;
        case 'ul': return <ul key={i} style={style}>{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>;
        case 'ol': return <ol key={i} style={style}>{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ol>;
        case 'code': return <div key={i} style={style} className="lesson-anim"><CodeBox lang={b.lang} text={b.text} /></div>;
        default: return <p key={i} style={style}>{inline(b.text)}</p>;
      }
    })}
  </div>
);

export default LessonContent;
