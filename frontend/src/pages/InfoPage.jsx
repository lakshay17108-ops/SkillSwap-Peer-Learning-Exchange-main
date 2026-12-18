import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';

const INFO_SECTIONS = {
  about: {
    eyebrow: 'About SkillSwap',
    title: 'Knowledge flows best when it is mutual.',
    paragraphs: [
      'SkillSwap is a peer-to-peer learning exchange built for students who want to learn practical craft directly from one another without paying tutoring fees.',
      'Instead of one-way marketplaces, SkillSwap highlights reciprocal matches—pairing two students who each hold a skill the other wants to practice.',
    ],
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Reach the community stewards.',
    paragraphs: [
      'Questions, campus chapter inquiries, or feedback on a session? Write to community@skillswap.edu.',
      'For moderation concerns or account issues, our student community stewards review reports within 24 hours.',
    ],
  },
  privacy: {
    eyebrow: 'Privacy Policy',
    title: 'Minimal data, clear boundaries.',
    paragraphs: [
      'SkillSwap stores only the profile details you choose to share—your name, campus, bio, availability, and the skills you offer or want to learn.',
      'Your password is encrypted with bcrypt and refresh tokens are stored as cryptographic hashes in HTTP-only cookies. We never sell student data or run third-party ad trackers.',
    ],
  },
  terms: {
    eyebrow: 'Community Terms',
    title: 'Respectful, unpaid peer exchange.',
    paragraphs: [
      'All exchanges arranged on SkillSwap are free of charge. Offering paid tutoring or commercial solicitation violates community guidelines.',
      'Honor scheduled swap sessions, communicate proactively if plans change, and provide honest, constructive feedback after completing a session.',
    ],
  },
};

export default function InfoPage() {
  const { topic } = useParams();
  const content = INFO_SECTIONS[topic] || INFO_SECTIONS.about;

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="app-main" style={{ maxWidth: 740 }}>
        <Link to="/" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, marginBottom: 20 }}>
          <ArrowLeft size={15} />
          <span>Back to overview</span>
        </Link>

        <span className="eyebrow">{content.eyebrow}</span>
        <h1 className="font-serif" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', marginTop: 8, lineHeight: 1.12 }}>
          {content.title}
        </h1>

        <div
          style={{
            marginTop: 28,
            paddingTop: 24,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            color: 'var(--text-secondary)',
            fontSize: 15.5,
            lineHeight: 1.7,
          }}
        >
          {content.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>
      </main>
    </div>
  );
}
