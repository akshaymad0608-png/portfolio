import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import PageHero from '../components/ui/PageHero';
import Reveal from '../components/ui/Reveal';
import FinalCTA from '../components/FinalCTA';
import SEO from '../components/SEO';
import { A, H2, LI, P, UL } from '../components/ui/PostKit';
import { PROJECTS } from '../constants';

/**
 * One page per live product, at /work/<slug>. Every word comes from the same
 * PROJECTS entry the /work cards render, so the two cannot disagree;
 * scripts/prerender.mjs reads that entry too and writes the static copy.
 */
const CaseStudy: React.FC = () => {
  const { slug } = useParams();
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return <Navigate to="/work" replace />;

  const others = PROJECTS.filter((p) => p.slug && p.slug !== project.slug);
  const path = `/work/${project.slug}`;

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: project.title,
      description: project.description,
      ...(project.link ? { url: project.link } : {}),
      applicationCategory: 'WebApplication',
      operatingSystem: 'Web',
      author: { '@type': 'Person', name: 'Akshay Mahajan', url: 'https://akshay.website/about' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://akshay.website/' },
        { '@type': 'ListItem', position: 2, name: 'Work', item: 'https://akshay.website/work' },
        { '@type': 'ListItem', position: 3, name: project.title, item: `https://akshay.website${path}` },
      ],
    },
  ];

  return (
    <PageTransition>
      <SEO schema={schema} />
      <PageHero eyebrow={`Case study · ${project.category} · ${project.year}`} title={project.title} lead={project.description} />

      <article className="relative pb-20 md:pb-28">
        <div className="container mx-auto max-w-shell px-6">
          <div className="mx-auto max-w-3xl">
            {project.image && (
              <Reveal>
                <img
                  src={project.image}
                  alt={`${project.title} screenshot`}
                  width={1200}
                  height={750}
                  decoding="async"
                  className="w-full rounded-[4px] border border-border"
                />
              </Reveal>
            )}

            <Reveal>
              <H2>The problem</H2>
              <P>{project.problem}</P>
              <H2>What I built</H2>
              <P>{project.solution}</P>
              <H2>What it does</H2>
              <UL>
                {project.features.map((f) => (
                  <LI key={f}>{f}</LI>
                ))}
              </UL>
              <H2>The result</H2>
              <P>{project.results}</P>
              <H2>Built with</H2>
              <P>{project.tech.join(', ')}.</P>
            </Reveal>

            {project.link && (
              <Reveal>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-10 inline-flex items-center gap-2 text-[16px] font-semibold text-wire"
                >
                  Open {project.title}
                  <ArrowUpRight size={18} />
                </a>
              </Reveal>
            )}

            <Reveal>
              <H2>More case studies</H2>
              <UL>
                {others.map((o) => (
                  <LI key={o.slug}>
                    <Link className="font-semibold text-text hover:text-wire" to={`/work/${o.slug}`}>
                      {o.title}
                    </Link>{' '}
                    {o.description}
                  </LI>
                ))}
              </UL>
              <P>
                See <A to="/work">all case studies</A>, the <A to="/services">services I offer</A> or{' '}
                <A to="/contact">tell me what you want built</A>.
              </P>
            </Reveal>
          </div>
        </div>
      </article>
      <FinalCTA />
    </PageTransition>
  );
};

export default CaseStudy;
