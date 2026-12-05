import React, { useState, useEffect, useRef } from 'react';
import { useStaticQuery, graphql } from 'gatsby';
import { GatsbyImage, getImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import sr from '@utils/sr';
import { srConfig } from '@config';
import { KEY_CODES } from '@utils';
import { IconArrow, IconGitHub } from '@components/icons';
import { usePrefersReducedMotion } from '@hooks';

const StyledProjectsGrid = styled.ul`
  ${({ theme }) => theme.mixins.resetList};
`;

const StyledProject = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 28px 52px;
  margin-bottom: 96px;

  &:nth-of-type(even) {
    flex-direction: row-reverse;
  }

  &:last-of-type {
    margin-bottom: 0;
  }

  @media (max-width: 640px) {
    gap: 18px;
    margin-bottom: 64px;
  }

  .project-image {
    flex: 1.3 1 480px;
    min-width: 0;
    display: block;
    border: 1px solid var(--line);
    border-radius: var(--img-r);
    cursor: zoom-in;

    &:after {
      opacity: 0.55;
    }

    .img {
      display: block;
      aspect-ratio: 16 / 10;
      background: #fff;
    }

    .img img {
      padding: 14px;
      object-fit: contain !important;

      @media (max-width: 640px) {
        padding: 8px;
      }
    }

    &:hover:after,
    &:focus-within:after {
      opacity: 0;
    }

    @media (hover: none) {
      &:after {
        opacity: 0;
      }
    }
  }

  .project-content {
    flex: 1 1 360px;
    min-width: 0;
  }

  .project-overline {
    margin: 0;
    color: var(--accent);
    font-family: var(--font-mono);
    font-size: 12.5px;
  }

  .project-title {
    margin: 8px 0 18px;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.03em;

    @media (max-width: 640px) {
      margin: 6px 0 14px;
      font-size: 22px;
    }
  }

  .project-description {
    padding: 22px 24px;
    border: 1px solid var(--soft);
    border-radius: var(--card-r);
    background: var(--soft);
    color: #34443b;
    font-size: 14.5px;
    line-height: 1.7;

    @media (max-width: 640px) {
      padding: 16px 18px;
      font-size: 14px;
    }

    p {
      margin: 0;
    }
    p + p {
      margin-top: 10px;
    }
    br {
      display: none;
    }
    a {
      ${({ theme }) => theme.mixins.inlineLink};
    }
  }

  .project-tech-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    margin: 18px 0 0;
    padding: 0;
    list-style: none;
    color: var(--muted);
    font-family: var(--font-mono);
    font-size: 12.5px;

    @media (max-width: 640px) {
      gap: 6px 14px;
      font-size: 12px;
    }
  }

  .project-links {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 18px;
  }

  .learn-more {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 0 16px;
    border: 1px solid var(--accent);
    border-radius: var(--btn-r);
    color: var(--accent);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 500;

    svg {
      width: 16px;
      height: 16px;
      transition: transform 0.2s;
    }

    &:hover,
    &:focus-visible {
      background: var(--soft);

      svg {
        transform: translateX(3px);
      }
    }
  }

  .icon-link {
    ${({ theme }) => theme.mixins.iconButton};
  }
`;

const StyledLightbox = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4vh 4vw;
  background: rgba(20, 20, 18, 0.82);
  cursor: zoom-out;

  @media (max-width: 640px) {
    padding: 12px;
  }

  img {
    width: auto;
    max-width: 100%;
    max-height: 100%;
    border-radius: 10px;
    background: #fff;
  }

  span {
    position: absolute;
    top: 18px;
    right: 24px;
    color: #fff;
    font-size: 12.5px;
    font-weight: 500;
    opacity: 0.8;
  }
`;

const Featured = () => {
  const data = useStaticQuery(graphql`
    {
      featured: allMarkdownRemark(
        filter: { fileAbsolutePath: { regex: "/featured/" } }
        sort: { fields: [frontmatter___date], order: ASC }
      ) {
        edges {
          node {
            frontmatter {
              title
              cover {
                publicURL
                childImageSharp {
                  gatsbyImageData(width: 1100, placeholder: BLURRED, formats: [AUTO, WEBP, AVIF])
                }
              }
              tech
              github
              external
              cta
            }
            html
          }
        }
      }
    }
  `);

  const featuredProjects = data.featured.edges.filter(({ node }) => node);
  const [zoom, setZoom] = useState(null);
  const revealTitle = useRef(null);
  const revealProjects = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealTitle.current, srConfig());
    revealProjects.current.forEach((ref, i) => sr.reveal(ref, srConfig(i * 100)));
  }, []);

  useEffect(() => {
    if (!zoom) {
      return;
    }
    const onKeyDown = e => {
      if (e.key === KEY_CODES.ESCAPE || e.key === KEY_CODES.ESCAPE_IE11) {
        setZoom(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [zoom]);

  return (
    <section id="projects">
      <h2 className="numbered-heading" ref={revealTitle}>
        Some things I’ve built
      </h2>

      <StyledProjectsGrid>
        {featuredProjects &&
          featuredProjects.map(({ node }, i) => {
            const { frontmatter, html } = node;
            const { title, tech, github, cover, cta } = frontmatter;
            const image = getImage(cover);
            const full = cover && cover.publicURL;
            const learnMore = cta || github;

            return (
              <StyledProject key={i} ref={el => (revealProjects.current[i] = el)}>
                <a
                  className="project-image tint"
                  href={full}
                  aria-label={`Enlarge the ${title} diagram`}
                  onClick={e => {
                    e.preventDefault();
                    setZoom({ src: full, alt: `${title} architecture diagram` });
                  }}
                >
                  <GatsbyImage
                    image={image}
                    alt={`${title} architecture diagram`}
                    className="img"
                    objectFit="contain"
                  />
                </a>

                <div className="project-content">
                  <p className="project-overline">Featured project</p>

                  <h3 className="project-title">{title}</h3>

                  <div className="project-description" dangerouslySetInnerHTML={{ __html: html }} />

                  {tech && tech.length > 0 && (
                    <ul className="project-tech-list">
                      {tech.map((t, j) => (
                        <li key={j}>{t}</li>
                      ))}
                    </ul>
                  )}

                  <div className="project-links">
                    {learnMore && (
                      <a className="learn-more" href={learnMore}>
                        Learn more
                        <IconArrow />
                      </a>
                    )}
                    {github && (
                      <a
                        className="icon-link"
                        href={github}
                        aria-label="View on GitHub"
                        title="View on GitHub"
                      >
                        <IconGitHub />
                      </a>
                    )}
                  </div>
                </div>
              </StyledProject>
            );
          })}
      </StyledProjectsGrid>

      {zoom && (
        <StyledLightbox role="dialog" aria-label="Enlarged diagram" onClick={() => setZoom(null)}>
          <span>Esc or click to close</span>
          <img src={zoom.src} alt={zoom.alt} />
        </StyledLightbox>
      )}
    </section>
  );
};

export default Featured;
