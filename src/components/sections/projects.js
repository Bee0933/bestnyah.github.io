import React, { useState, useEffect, useRef } from 'react';
import { Link, useStaticQuery, graphql } from 'gatsby';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { Icon } from '@components/icons';
import { usePrefersReducedMotion } from '@hooks';

const StyledProjectsSection = styled.section`
  padding-top: 20px;

  @media (max-width: 640px) {
    padding-top: 20px;
  }

  h2 {
    margin: 0 0 10px;
    text-align: center;
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: 0.005em;
    text-transform: uppercase;

    @media (max-width: 640px) {
      font-size: 28px;
    }
  }

  .archive-link {
    display: block;
    width: max-content;
    margin: 0 auto 36px;
    color: var(--accent);
    font-family: var(--font-mono);
    font-size: 12.5px;
  }

  .projects-grid {
    ${({ theme }) => theme.mixins.resetList};
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 12px;

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  }

  .more {
    margin-top: 24px;
    text-align: center;
  }

  .more-button {
    ${({ theme }) => theme.mixins.ghostButton};
    background: none;
    font-family: var(--font-mono);
    font-weight: 500;
  }
`;

const StyledProject = styled.li`
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 18px 20px;
  border: 1px solid var(--line);
  border-radius: var(--card-r);
  background: var(--surface);
  transition: transform 0.2s, border-color 0.2s;

  &:hover,
  &:focus-within {
    transform: translateY(-3px);
    border-color: var(--accent);
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover,
    &:focus-within {
      transform: none;
    }
  }

  .project-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .folder {
      color: var(--accent);
      width: 22px;
      height: 22px;
    }

    .project-links {
      display: flex;
      gap: 10px;
      color: var(--muted);

      a {
        position: relative;
        z-index: 2;
        display: block;
        width: 18px;
        height: 18px;

        /* Invisible larger hit area so the icon is easy to tap on phones */
        &:after {
          content: '';
          position: absolute;
          inset: -11px -5px;
        }
      }
    }
  }

  .project-title {
    margin: 0 0 6px;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.01em;

    a {
      position: static;

      /* the whole card is clickable */
      &:before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 1;
      }
    }
  }

  .project-description {
    color: var(--muted);
    font-size: 13px;
    line-height: 1.55;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;

    p {
      margin: 0;
      display: inline;
    }
  }

  .project-tech-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin: auto 0 0;
    padding: 14px 0 0;
    list-style: none;
    color: var(--muted);
    font-family: var(--font-mono);
    font-size: 11.5px;
  }
`;

const GRID_LIMIT = 6;

const Projects = () => {
  const data = useStaticQuery(graphql`
    query {
      projects: allMarkdownRemark(
        filter: {
          fileAbsolutePath: { regex: "/projects/" }
          frontmatter: { showInProjects: { ne: false } }
        }
        sort: { fields: [frontmatter___date], order: DESC }
      ) {
        edges {
          node {
            frontmatter {
              title
              tech
              github
              external
            }
            html
          }
        }
      }
    }
  `);

  const [showMore, setShowMore] = useState(false);
  const revealTitle = useRef(null);
  const revealArchiveLink = useRef(null);
  const revealGrid = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealTitle.current, srConfig());
    sr.reveal(revealArchiveLink.current, srConfig());
    sr.reveal(revealGrid.current, srConfig());
  }, []);

  const projects = data.projects.edges.filter(({ node }) => node);
  const projectsToShow = showMore ? projects : projects.slice(0, GRID_LIMIT);

  return (
    <StyledProjectsSection>
      <h2 ref={revealTitle}>Other noteworthy projects</h2>

      <Link className="archive-link" to="/archive" ref={revealArchiveLink}>
        view the archive
      </Link>

      <ul className="projects-grid" ref={revealGrid}>
        {projectsToShow.map(({ node }, i) => {
          const { frontmatter, html } = node;
          const { github, external, title, tech } = frontmatter;
          const hasExternal = external && external !== '#';
          const mainLink = github || (hasExternal ? external : null);

          return (
            <StyledProject key={i}>
              <div className="project-top">
                <div className="folder">
                  <Icon name="Folder" />
                </div>
                <div className="project-links">
                  {github && (
                    <a href={github} aria-label="GitHub Link" target="_blank" rel="noreferrer">
                      <Icon name="GitHub" />
                    </a>
                  )}
                  {hasExternal && (
                    <a href={external} aria-label="External Link" target="_blank" rel="noreferrer">
                      <Icon name="External" />
                    </a>
                  )}
                </div>
              </div>

              <h3 className="project-title">
                {mainLink ? (
                  <a href={mainLink} target="_blank" rel="noreferrer">
                    {title}
                  </a>
                ) : (
                  title
                )}
              </h3>

              <div className="project-description" dangerouslySetInnerHTML={{ __html: html }} />

              {tech && (
                <ul className="project-tech-list">
                  {tech.slice(0, 4).map((t, j) => (
                    <li key={j}>{t}</li>
                  ))}
                </ul>
              )}
            </StyledProject>
          );
        })}
      </ul>

      {projects.length > GRID_LIMIT && (
        <div className="more">
          <button className="more-button" onClick={() => setShowMore(!showMore)}>
            Show {showMore ? 'less' : 'more'}
          </button>
        </div>
      )}
    </StyledProjectsSection>
  );
};

export default Projects;
