import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../../components/common/Reveal.jsx';
import CountUp from '../../components/common/CountUp.jsx';
import CourseCard from '../../components/student/CourseCard';
import { usePlatformStats } from '../../data/platformStats';
import '../styles/public/Home.css';

const ROTATING_WORDS = ['Python', 'Java', 'C Programming', 'Web Development', 'Data Science'];

// Each chip cycles through its own list, popping to the next name.
const FLOATING_CHIPS = [
  { className: 'chip-1', labels: ['🐍 Python', '#️⃣ C#', '🤖 Machine Learning'] },
  { className: 'chip-2', labels: ['☕ Java', '🗄️ SQL', '🍃 Spring Boot'] },
  { className: 'chip-3', labels: ['⚙️ C / C++', '🟢 Node.js', '🐳 DevOps'] },
  { className: 'chip-4', labels: ['🌐 Web Dev', '🟣 .NET Full Stack', '🅰️ Angular'] },
  { className: 'chip-5', labels: ['☁️ Cloud / AWS', '🐘 PostgreSQL', '🔷 TypeScript'] },
  { className: 'chip-6', labels: ['📊 Data Science', '📈 Power BI', '🧠 AI Basics'] },
  { className: 'chip-7', labels: ['⚛️ React', '📜 JavaScript', '🎨 UI / UX'] },
  { className: 'chip-8', labels: ['🧪 Testing', '🔐 Cyber Security', '📱 Android'] },
];

// Clockwise around the hero, starting top-left:
// top-left → top-right → right side down → bottom-right → bottom-left → left side up.
const CLOCKWISE_ORDER = ['chip-1', 'chip-4', 'chip-5', 'chip-6', 'chip-8', 'chip-7', 'chip-3', 'chip-2'];

// One chip changes at a time, every CHIP_STEP ms.
const CHIP_STEP = 1800;

const FloatingChip = ({ className, label }) => (
  <span className={`hero-chip ${className}`}>
    <span className="hero-chip-label" key={label}>{label}</span>
  </span>
);

const FEATURES = [
  { icon: '🎯', title: 'Structured Learning', text: 'Step-by-step chapters and lessons that build your skills one concept at a time.' },
  { icon: '🏆', title: 'Verified Certificates', text: 'Earn certificates anyone can verify online with a unique certificate ID.' },
  { icon: '🛡️', title: 'Fair, Monitored Exams', text: 'Camera-on final exams with tab-switch monitoring keep every result honest.' },
  { icon: '📱', title: 'Learn Anywhere', text: 'Pick up where you left off on any device, at any time that suits you.' },
];

const STEPS = [
  { n: 1, title: 'Pick a course', text: 'Browse programming, web, database and data science tracks.' },
  { n: 2, title: 'Learn & practise', text: 'Work through chapters and test yourself with quick quizzes.' },
  { n: 3, title: 'Get certified', text: 'Pass the final exam and download your verified certificate.' },
];

const Home = () => {
  const [wordIndex, setWordIndex] = useState(0);
  const { courses, stats } = usePlatformStats();
  const popular = courses.slice(0, 3);
  const [chipLabelIndex, setChipLabelIndex] = useState(() =>
    Object.fromEntries(FLOATING_CHIPS.map(c => [c.className, 0]))
  );

  // Advance chips one at a time, in clockwise order.
  useEffect(() => {
    let step = 0;
    const id = setInterval(() => {
      const chip = CLOCKWISE_ORDER[step % CLOCKWISE_ORDER.length];
      step += 1;
      setChipLabelIndex(prev => ({ ...prev, [chip]: prev[chip] + 1 }));
    }, CHIP_STEP);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setWordIndex(i => (i + 1) % ROTATING_WORDS.length), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="home">

      {/* Hero */}
      <section className="hero">
        <div className="hero-blob blob-a" aria-hidden="true" />
        <div className="hero-blob blob-b" aria-hidden="true" />
        <div className="hero-blob blob-c" aria-hidden="true" />

        <div className="hero-chips" aria-hidden="true">
          {FLOATING_CHIPS.map(chip => (
            <FloatingChip
              key={chip.className}
              className={chip.className}
              label={chip.labels[chipLabelIndex[chip.className] % chip.labels.length]}
            />
          ))}
        </div>

        <div className="hero-content">
          <span className="hero-badge">✨ Learn at your own pace, start any time</span>
          <h1>
            Learn <span className="hero-rotator" key={wordIndex}>{ROTATING_WORDS[wordIndex]}</span>
            <br />without limits
          </h1>
          <p>Hands-on training programs with structured lessons, practice quizzes and verified certificates. Learn at your own pace.</p>
          <div className="hero-buttons">
            <Link to="/courses" className="btn-primary">Explore Courses →</Link>
            <Link to="/register" className="btn-secondary">Get Started Free</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats">
        {stats.map((s, i) => (
          <Reveal className="stat-card" delay={i * 90} key={s.label}>
            <h2><CountUp end={s.end} suffix={s.suffix} /></h2>
            <p>{s.label}</p>
          </Reveal>
        ))}
      </section>

      {/* Popular courses */}
      <section className="popular">
        <Reveal className="section-head">
          <span className="section-eyebrow">Popular right now</span>
          <h2 className="section-title">Start with a favourite</h2>
        </Reveal>
        <div className="popular-grid">
          {popular.map((course, i) => (
            <Reveal delay={i * 120} key={course.id}>
              <CourseCard course={course} />
            </Reveal>
          ))}
        </div>
        <Reveal className="popular-more">
          <Link to="/courses" className="btn-link">View all courses →</Link>
        </Reveal>
      </section>

      {/* How it works */}
      <section className="steps">
        <Reveal className="section-head">
          <span className="section-eyebrow">How it works</span>
          <h2 className="section-title">Three steps to your certificate</h2>
        </Reveal>
        <div className="steps-grid">
          {STEPS.map((step, i) => (
            <Reveal className="step-card" delay={i * 120} key={step.n}>
              <span className="step-number">{step.n}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <Reveal className="section-head">
          <span className="section-eyebrow">Why Training Scheduler</span>
          <h2 className="section-title">Everything you need to grow</h2>
        </Reveal>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <Reveal className="feature-card" delay={i * 90} key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <Reveal className="cta-box">
          <h2>Ready to start learning?</h2>
          <p>Join thousands of students already building their careers on Training Scheduler.</p>
          <Link to="/register" className="btn-primary">Join for free</Link>
        </Reveal>
      </section>

    </div>
  );
};

export default Home;
