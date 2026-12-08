import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useSiteContentStore } from '../store/useSiteContentStore';

export default function AboutPage() {
  useDocumentTitle('About');
  const aboutText = useSiteContentStore((state) => state.content.about);

  return (
    <div className="max-w-3xl animate-in fade-in duration-500">
      <span className="text-xs font-bold tracking-widest text-brand-accentDark mb-4 block">
        {aboutText.badge}
      </span>
      <h1 className="text-5xl text-brand-primary mb-6">
        {aboutText.headingLine1}
        <br />
        <em className="text-brand-accentDark">{aboutText.headingHighlight}</em>
      </h1>
      <p className="text-lg text-gray-600 leading-relaxed mb-12 whitespace-pre-line">
        {aboutText.description}
      </p>
      <div className="grid md:grid-cols-3 gap-8 py-12 border-y border-brand-border mb-12">
        {(aboutText.pillars || []).map((pillar, i) => (
          <article key={`${pillar.title}-${i}`}>
            <span className="text-brand-accentDark font-bold text-xs">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h2 className="text-2xl mt-2 mb-3 text-brand-dark">{pillar.title}</h2>
            <p className="text-sm text-gray-600 whitespace-pre-line">{pillar.description}</p>
          </article>
        ))}
      </div>
      <Link
        to="/library"
        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-brand-primary text-[#fffdf7] text-sm font-semibold rounded hover:-translate-y-0.5 hover:bg-brand-primaryHover transition-all"
      >
        {aboutText.ctaText} <ArrowUpRight size={18} />
      </Link>
    </div>
  );
}
