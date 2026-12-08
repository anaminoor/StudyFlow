import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { ToastContext } from '../context/ToastContext.js';
import SiteHeader from '../components/SiteHeader.jsx';
import FeatureCard from '../components/FeatureCard.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import {
  ABOUT_POINTS,
  CONTACT_DETAILS,
  FEATURES,
  PREVIEW_TASKS,
  PROOF_AVATARS,
  VALUE_WORDS,
} from '../data/landing.js';

const EMPTY_CONTACT = { name: '', email: '', message: '' };

// The dashboard picture in the hero section (sample content).
function DashboardPreview() {
  return (
    <div className="hero-visual" aria-label="StudyFlow dashboard preview">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="dashboard-card">
        <aside className="dashboard-side">
          <div className="side-logo"><span>✓</span></div>
          <div className="side-icons"><i className="active">⌂</i><i>✓</i><i>◫</i><i>◷</i></div>
          <div className="side-user">J</div>
        </aside>
        <section className="dashboard-main">
          <div className="dashboard-top">
            <div>
              <span className="dash-date">Tuesday, October 24</span>
              <h2>Good morning, Noor<span>👋</span></h2>
            </div>
            <Link className="add-task" to="/signup">+ Add task</Link>
          </div>
          <div className="dash-content">
            <div className="tasks-panel">
              <div className="panel-heading">
                <h3>Today’s tasks</h3>
                <span className="count">{PREVIEW_TASKS.length} tasks</span>
              </div>
              {PREVIEW_TASKS.map((task) => (
                <article className="task-row" key={task.title}>
                  <span className={`checkbox${task.done ? ' checked' : ''}`}>{task.done ? '✓' : ''}</span>
                  <div>
                    <strong>{task.title}</strong>
                    <small><b className={`dot ${task.dot}`} /> {task.subject} · {task.due}</small>
                  </div>
                  <span className={`priority ${task.priority}`}>{task.label}</span>
                </article>
              ))}
            </div>
            <div className="summary-panel">
              <h3>Your progress</h3>
              <div className="progress-ring">
                <div><strong>72%</strong><small>complete</small></div>
              </div>
              <p>You’re doing amazing! Keep up the momentum.</p>
              <div className="deadline-card">
                <span className="calendar-icon">▣</span>
                <div><small>UP NEXT</small><strong>Essay draft</strong><span>Due in 2 days</span></div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <div className="floating-card streak-float">
        <span>🔥</span>
        <div><strong>7 day streak!</strong><small>Keep it going</small></div>
      </div>
    </div>
  );
}

export default function Landing() {
  usePageTitle('StudyFlow — Your smarter student life');
  const { showToast } = useContext(ToastContext);
  const [contact, setContact] = useState(EMPTY_CONTACT);

  const updateContact = (field) => (event) => setContact((prev) => ({ ...prev, [field]: event.target.value }));

  const handleContactSubmit = (event) => {
    event.preventDefault();
    showToast("Message sent! We'll get back to you soon.");
    setContact(EMPTY_CONTACT);
  };

  return (
    <div className="container">
      <div className="page-glow glow-one" />
      <div className="page-glow glow-two" />

      <SiteHeader />

      <main id="home">
        <section className="hero container">
          <div className="hero-copy">
            <div className="eyebrow"><span className="sparkle">✦</span> Your smart study companion</div>
            <h1>Stay ahead of<br /><em>every deadline.</em></h1>
            <p>Bring your assignments, study plans, and goals together in one calm, focused workspace.</p>
            <div className="hero-buttons">
              <Link className="button button-primary get-started" to="/signup">Get started for free <span>→</span></Link>
              <Link className="play-button" to="/login"><span className="play-icon">▶</span> See how it works</Link>
            </div>
            <div className="student-proof">
              <div className="avatar-stack" aria-label="Student users">
                {PROOF_AVATARS.map((avatar) => (
                  <span key={avatar.className} className={`avatar ${avatar.className}`}>{avatar.letter}</span>
                ))}
              </div>
              <p><strong>10,000+</strong> students are studying smarter</p>
            </div>
          </div>
          <DashboardPreview />
        </section>

        <section className="logo-strip container">
          <p>Made for students who want to make every day count</p>
          <div>
            {VALUE_WORDS.map((word) => <span key={word}>{word}</span>)}
          </div>
        </section>

        <section className="features section container" id="features">
          <div className="section-heading">
            <div>
              <span className="eyebrow"><span className="sparkle">✦</span> Everything in one place</span>
              <h2>Less stress. More <em>progress.</em></h2>
            </div>
            <p>StudyFlow gives you a simple system for managing your student life, so you can focus on learning.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map((feature) => <FeatureCard key={feature.id} feature={feature} />)}
          </div>
        </section>

        <section className="about-section section container" id="about">
          <div className="about-card">
            <div className="about-illustration">
              <span className="book-one">▰</span>
              <span className="book-two">▰</span>
              <span className="about-star">✦</span>
              <div className="student-circle">☺</div>
            </div>
            <div className="about-copy">
              <span className="eyebrow"><span className="sparkle">✦</span> About StudyFlow</span>
              <h2>A calmer way to manage your <em>student life.</em></h2>
              <p>StudyFlow helps students keep assignments, subjects, and deadlines organized in one simple, focused space.</p>
              <div className="about-points">
                {ABOUT_POINTS.map((point) => <span key={point}>{point}</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="contact-section container" id="contact">
          <div className="contact-copy">
            <span className="eyebrow"><span className="sparkle">✦</span> We would love to hear from you</span>
            <h2>Have a question? <em>Say hello.</em></h2>
            <p>Send us a message and our friendly student-support team will be happy to help.</p>
            {CONTACT_DETAILS.map((detail) => (
              <div className="contact-detail" key={detail.label}>
                <span>{detail.icon}</span>
                <div><small>{detail.label}</small><strong>{detail.value}</strong></div>
              </div>
            ))}
          </div>
          <form className="contact-form" onSubmit={handleContactSubmit}>
            <label>
              Your name
              <input type="text" placeholder="Enter your name" required value={contact.name} onChange={updateContact('name')} />
            </label>
            <label>
              Email address
              <input type="email" placeholder="you@email.com" required value={contact.email} onChange={updateContact('email')} />
            </label>
            <label>
              Message
              <textarea placeholder="How can we help?" required value={contact.message} onChange={updateContact('message')} />
            </label>
            <button className="button button-primary" type="submit">Send message <span>→</span></button>
          </form>
        </section>
      </main>

      <footer className="footer container">
        <Link className="brand" to="/"><span className="brand-mark">✓</span><span>studyflow</span></Link>
        <p>© 2026 StudyFlow. Built for brighter study days.</p>
        <div><a href="#about">About Us</a><a href="#contact">Contact Us</a></div>
      </footer>
    </div>
  );
}
