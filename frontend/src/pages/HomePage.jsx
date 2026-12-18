import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Camera,
  ChevronLeft,
  ChevronRight,
  Code2,
  Film,
  Megaphone,
  Mic,
  Music,
  PenTool,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import SkillTag from '../components/SkillTag';
import { useAuth } from '../hooks/useAuth';

const SLIDES = [
  { id: 'intro', label: 'Overview' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'discover-skills', label: 'Skills' },
  { id: 'perfect-matches', label: 'Matches' },
  { id: 'community', label: 'Community' },
];

const SKILL_CATEGORIES = [
  {
    name: 'Development',
    icon: Code2,
    samples: 'Python, React, TypeScript',
  },
  {
    name: 'UI/UX Design',
    icon: PenTool,
    samples: 'Figma, Typography, Systems',
  },
  {
    name: 'Photography',
    icon: Camera,
    samples: 'Portraits, Composition, Lightroom',
  },
  {
    name: 'Video Editing',
    icon: Film,
    samples: 'Premiere Pro, Storytelling, Motion',
  },
  {
    name: 'Public Speaking',
    icon: Mic,
    samples: 'Presentations, Rhetoric, Debate',
  },
  {
    name: 'Data Science',
    icon: BarChart3,
    samples: 'SQL, Analytics, ML Basics',
  },
  {
    name: 'Marketing',
    icon: Megaphone,
    samples: 'Content Strategy, SEO, Copywriting',
  },
  {
    name: 'Music',
    icon: Music,
    samples: 'Acoustic Guitar, Mixing, Theory',
  },
];

const SAMPLE_EXCHANGES = [
  { a: 'Python', b: 'React', note: 'CS & Design peers' },
  { a: 'Typography', b: 'Public Speaking', note: 'Portfolio prep' },
  { a: 'Photography', b: 'SQL Analysis', note: 'Campus studio' },
  { a: 'Acoustic Guitar', b: 'Premiere Pro', note: 'Weekend swap' },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const categoryRailRef = useRef(null);

  const goToSlide = useCallback((index) => {
    setActiveSlide(Math.max(0, Math.min(SLIDES.length - 1, index)));
  }, []);

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => Math.min(SLIDES.length - 1, prev + 1));
  }, []);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  const handleTouchStart = (e) => {
    if (e.target.closest('.category-rail')) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  const scrollCategoryRail = (direction) => {
    if (!categoryRailRef.current) return;
    categoryRailRef.current.scrollBy({ left: direction * 260, behavior: 'smooth' });
  };

  const openCategory = (categoryName) => {
    navigate(`/discover?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <div className="home-shell">
      <Navbar
        slideLinks={SLIDES}
        activeSlide={activeSlide}
        onSelectSlide={goToSlide}
      />

      <main
        className="home-viewport"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription="carousel"
        aria-label="SkillSwap introduction"
      >
        <div
          className="home-track"
          style={{ transform: `translateX(-${activeSlide * 20}%)` }}
        >
          {/* Slide 1 – Introduction */}
          <section className="home-slide" aria-hidden={activeSlide !== 0}>
            <div className="home-slide-inner slide-intro-grid">
              <div>
                <span className="eyebrow">01 — Peer Learning Exchange</span>
                <h1 className="slide-headline-xl">
                  Your skills have value.
                  <br />
                  Trade them, don&apos;t sell them.
                </h1>
                <p className="slide-lead">
                  Learn something new by teaching something you already know. Meet
                  students, exchange knowledge and grow together.
                </p>

                <div className="slide-actions">
                  <Link to="/discover" className="btn btn-primary btn-lg">
                    <span>Explore Skills</span>
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    to={isAuthenticated ? '/profile' : '/register'}
                    className="btn btn-secondary btn-lg"
                  >
                    {isAuthenticated ? 'Manage Your Profile' : 'Join the Community'}
                  </Link>
                </div>
              </div>

              <div className="intro-ledger" aria-label="Sample student exchanges">
                <div className="intro-ledger-header">
                  <span>Active Campus Exchanges</span>
                  <span>$0 · Peer to Peer</span>
                </div>
                {SAMPLE_EXCHANGES.map((pair) => (
                  <div key={`${pair.a}-${pair.b}`} className="intro-ledger-row">
                    <div className="intro-ledger-pair">
                      <span>{pair.a}</span>
                      <ArrowLeftRight size={14} className="intro-ledger-arrow" />
                      <span>{pair.b}</span>
                    </div>
                    <span className="intro-ledger-meta">{pair.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Slide 2 – How It Works */}
          <section className="home-slide" aria-hidden={activeSlide !== 1}>
            <div className="home-slide-inner">
              <span className="eyebrow">02 — How It Works</span>
              <h2 className="slide-headline-lg">Learning works better together.</h2>

              <div className="steps-composition">
                <div className="step-column">
                  <div className="step-header-row">
                    <span className="step-index">01</span>
                    <span className="step-connector" aria-hidden="true" />
                  </div>
                  <h3 className="step-title">01 – Share your skills.</h3>
                  <p className="step-desc">
                    List what you already practice confidently and the subjects you
                    want to pick up next, along with when you are available.
                  </p>
                </div>

                <div className="step-column">
                  <div className="step-header-row">
                    <span className="step-index">02</span>
                    <span className="step-connector" aria-hidden="true" />
                  </div>
                  <h3 className="step-title">02 – Find your match.</h3>
                  <p className="step-desc">
                    Discover students with complementary goals—people who teach what
                    you want to learn and want to learn what you already know.
                  </p>
                </div>

                <div className="step-column">
                  <div className="step-header-row">
                    <span className="step-index">03</span>
                    <span className="step-connector" aria-hidden="true" />
                  </div>
                  <h3 className="step-title">03 – Learn from each other.</h3>
                  <p className="step-desc">
                    Send a swap request, complete your sessions together, and leave
                    thoughtful peer feedback—completely free of cost.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Slide 3 – Discover Skills */}
          <section className="home-slide" aria-hidden={activeSlide !== 2}>
            <div className="home-slide-inner">
              <div className="categories-header-row">
                <div>
                  <span className="eyebrow">03 — Discover Skills</span>
                  <h2 className="slide-headline-lg">
                    There&apos;s always something worth learning.
                  </h2>
                </div>

                <div className="category-rail-controls">
                  <button
                    type="button"
                    className="slide-arrow-btn"
                    onClick={() => scrollCategoryRail(-1)}
                    aria-label="Scroll categories left"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="slide-arrow-btn"
                    onClick={() => scrollCategoryRail(1)}
                    aria-label="Scroll categories right"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <Link to="/discover" className="btn btn-primary btn-sm" style={{ marginLeft: 8 }}>
                    Explore all skills
                  </Link>
                </div>
              </div>

              <div className="category-rail" ref={categoryRailRef}>
                {SKILL_CATEGORIES.map((category, idx) => {
                  const Icon = category.icon;
                  return (
                    <button
                      key={category.name}
                      type="button"
                      className="category-tile"
                      onClick={() => openCategory(category.name)}
                    >
                      <div className="category-tile-top">
                        <span className="category-tile-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <Icon size={18} strokeWidth={1.6} />
                      </div>
                      <div>
                        <div className="category-tile-name">{category.name}</div>
                        <div className="category-tile-sub">{category.samples}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Slide 4 – Perfect Matches */}
          <section className="home-slide" aria-hidden={activeSlide !== 3}>
            <div className="home-slide-inner">
              <span className="eyebrow">04 — Reciprocal Discovery</span>
              <h2 className="slide-headline-lg">
                Not just similar interests. Mutual value.
              </h2>
              <p className="slide-lead" style={{ marginTop: 14 }}>
                Both students teach what they know and learn what they need—every
                session creates equal value on both sides.
              </p>

              <div className="match-demo-layout">
                <div className="match-demo-person">
                  <div className="match-demo-role">
                    <span className="match-demo-name">Rahul</span>
                    <span className="eyebrow">IIIT Hyderabad</span>
                  </div>
                  <div className="match-demo-rows">
                    <div className="match-demo-row">
                      <span style={{ color: 'var(--text-muted)' }}>Offers</span>
                      <SkillTag label="Python" variant="offered" />
                    </div>
                    <div className="match-demo-row">
                      <span style={{ color: 'var(--text-muted)' }}>Wants</span>
                      <SkillTag label="React" variant="wanted" />
                    </div>
                  </div>
                </div>

                <div className="match-demo-bridge">
                  <span className="match-pill-label">
                    <ArrowLeftRight size={14} />
                    <span>Perfect Match</span>
                  </span>
                  <p className="match-bridge-note">
                    Rahul teaches Python while Priya teaches React.
                  </p>
                </div>

                <div className="match-demo-person">
                  <div className="match-demo-role">
                    <span className="match-demo-name">Priya</span>
                    <span className="eyebrow">NIT Surathkal</span>
                  </div>
                  <div className="match-demo-rows">
                    <div className="match-demo-row">
                      <span style={{ color: 'var(--text-muted)' }}>Offers</span>
                      <SkillTag label="React" variant="offered" />
                    </div>
                    <div className="match-demo-row">
                      <span style={{ color: 'var(--text-muted)' }}>Wants</span>
                      <SkillTag label="Python" variant="wanted" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Slide 5 – Community / Final CTA */}
          <section className="home-slide" aria-hidden={activeSlide !== 4}>
            <div className="home-slide-inner">
              <div className="slide-cta-wrap">
                <span className="eyebrow">05 — Join SkillSwap</span>
                <h2 className="slide-headline-xl">
                  Someone knows what you want to learn.
                </h2>
                <p className="slide-lead">
                  And someone wants to learn what you already know.
                </p>

                <div className="slide-actions">
                  <Link
                    to={isAuthenticated ? '/profile' : '/register'}
                    className="btn btn-primary btn-lg"
                  >
                    Create Your Profile
                  </Link>
                  <Link to="/discover" className="btn btn-secondary btn-lg">
                    Explore Community
                  </Link>
                </div>
              </div>

              <footer className="home-minimal-footer">
                <span>SkillSwap · Student Peer Learning Exchange</span>
                <nav className="home-footer-links" aria-label="Footer navigation">
                  <Link to="/info/about">About</Link>
                  <Link to="/info/contact">Contact</Link>
                  <Link to="/info/privacy">Privacy</Link>
                  <Link to="/info/terms">Terms</Link>
                </nav>
              </footer>
            </div>
          </section>
        </div>

        {/* Bottom Presentation Controls */}
        <div className="home-controls-bar">
          <div className="slide-progress-text" aria-live="polite">
            {String(activeSlide + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
          </div>

          <div className="slide-indicators" role="tablist" aria-label="Slide navigation">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={activeSlide === idx}
                aria-label={`Go to slide ${idx + 1}: ${slide.label}`}
                className={`slide-indicator-btn ${activeSlide === idx ? 'is-active' : ''}`}
                onClick={() => goToSlide(idx)}
              >
                <span className="slide-indicator-dot" aria-hidden="true" />
                <span className="slide-indicator-label">{slide.label}</span>
              </button>
            ))}
          </div>

          <div className="slide-arrow-group">
            <button
              type="button"
              className="slide-arrow-btn"
              onClick={prevSlide}
              disabled={activeSlide === 0}
              aria-label="Previous slide"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className="slide-arrow-btn"
              onClick={nextSlide}
              disabled={activeSlide === SLIDES.length - 1}
              aria-label="Next slide"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
