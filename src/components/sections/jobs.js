import React, { useState, useEffect, useRef } from 'react';
import { useStaticQuery, graphql } from 'gatsby';
import styled from 'styled-components';
import { srConfig } from '@config';
import { KEY_CODES } from '@utils';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const StyledJobsSection = styled.section`
  .inner {
    display: flex;
    flex-wrap: wrap;
    gap: 24px 48px;

    @media (max-width: 640px) {
      gap: 20px;
    }
  }
`;

const StyledTabList = styled.div`
  flex: 0 0 210px;
  display: flex;
  flex-direction: column;
  border-left: 1.5px solid var(--line-strong);

  @media (max-width: 640px) {
    flex: 1 1 100%;
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden; /* slide sideways only, no up-and-down wobble */
    overscroll-behavior-x: contain;
    margin: 0 -20px;
    padding: 0 20px;
    border-left: 0;
    box-shadow: inset 0 -1.5px 0 var(--line-strong); /* bottom line drawn inside, so nothing pokes out */
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

const StyledTabButton = styled.button`
  margin-left: -1.5px;
  padding: 11px 18px;
  border: 0;
  border-left: 1.5px solid ${({ isActive }) => (isActive ? 'var(--accent)' : 'transparent')};
  border-radius: 0;
  background: ${({ isActive }) => (isActive ? 'var(--soft)' : 'transparent')};
  color: ${({ isActive }) => (isActive ? 'var(--accent)' : 'var(--muted)')};
  font-family: var(--font-mono);
  font-size: var(--fz-xs);
  line-height: 1.5;
  text-align: left;
  transition: all 0.2s;

  &:hover,
  &:focus-visible {
    color: var(--accent);
    background: var(--soft);
  }

  @media (max-width: 640px) {
    margin: 0;
    padding: 10px 14px;
    border-left: 0;
    border-bottom: 1.5px solid ${({ isActive }) => (isActive ? 'var(--accent)' : 'transparent')};
    white-space: nowrap;
  }
`;

const StyledTabPanels = styled.div`
  flex: 1 1 480px;
  min-width: 0;
  min-height: 340px;

  @media (max-width: 820px) {
    min-height: 0;
  }
`;

const StyledTabPanel = styled.div`
  h3 {
    margin: 2px 0 0;
    font-size: 19px;
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.01em;

    @media (max-width: 640px) {
      font-size: 17px;
    }

    .company {
      color: var(--accent);
    }

    a {
      color: var(--accent);
    }
  }

  .range {
    margin: 6px 0 0;
    color: var(--muted);
    font-family: var(--font-mono);
    font-size: 12.5px;
  }

  ul {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 20px 0 0;
    padding: 0;
    list-style: none;

    li {
      position: relative;
      padding-left: 22px;
      color: var(--muted);
      font-size: 15px;

      @media (max-width: 640px) {
        font-size: 14.5px;
      }

      &:before {
        content: '▹';
        position: absolute;
        left: 0;
        color: var(--accent);
      }
    }
  }
`;

// Short tab names: "Technocolabs Softwares" -> "Technocolabs · Intern" / "· Engineer" / "· Lead"
const tabLabel = (company, title, companies) => {
  let label = company.replace(' Softwares', '').replace(' (Freelance)', '');
  if (companies.filter(c => c === company).length > 1) {
    if (/intern/i.test(title)) {
      label += ' · Intern';
    } else if (/lead/i.test(title)) {
      label += ' · Lead';
    } else {
      label += ' · Engineer';
    }
  }
  return label;
};

const Jobs = () => {
  const data = useStaticQuery(graphql`
    query {
      jobs: allMarkdownRemark(
        filter: { fileAbsolutePath: { regex: "/jobs/" } }
        sort: { fields: [frontmatter___date], order: DESC }
      ) {
        edges {
          node {
            frontmatter {
              title
              company
              location
              range
              url
            }
            html
          }
        }
      }
    }
  `);

  const jobsData = data.jobs.edges;
  const companies = jobsData.map(({ node }) => node.frontmatter.company);

  const [activeTabId, setActiveTabId] = useState(0);
  const [tabFocus, setTabFocus] = useState(null);
  const tabs = useRef([]);
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  const focusTab = () => {
    if (tabs.current[tabFocus]) {
      tabs.current[tabFocus].focus();
      return;
    }
    // If we're at the end, go to the start
    if (tabFocus >= tabs.current.length) {
      setTabFocus(0);
    }
    // If we're at the start, move to the end
    if (tabFocus < 0) {
      setTabFocus(tabs.current.length - 1);
    }
  };

  // Only re-run the effect if tabFocus changes
  useEffect(() => focusTab(), [tabFocus]);

  // Move between tabs with the arrow keys
  const onKeyDown = e => {
    switch (e.key) {
      case KEY_CODES.ARROW_UP:
      case KEY_CODES.ARROW_LEFT: {
        e.preventDefault();
        setTabFocus((tabFocus === null ? activeTabId : tabFocus) - 1);
        break;
      }

      case KEY_CODES.ARROW_DOWN:
      case KEY_CODES.ARROW_RIGHT: {
        e.preventDefault();
        setTabFocus((tabFocus === null ? activeTabId : tabFocus) + 1);
        break;
      }

      default: {
        break;
      }
    }
  };

  return (
    <StyledJobsSection id="jobs" ref={revealContainer}>
      <h2 className="numbered-heading">Where I’ve worked</h2>

      <div className="inner">
        <StyledTabList role="tablist" aria-label="Job tabs" onKeyDown={e => onKeyDown(e)}>
          {jobsData &&
            jobsData.map(({ node }, i) => {
              const { company, title } = node.frontmatter;
              return (
                <StyledTabButton
                  key={i}
                  isActive={activeTabId === i}
                  onClick={() => setActiveTabId(i)}
                  ref={el => (tabs.current[i] = el)}
                  id={`tab-${i}`}
                  role="tab"
                  tabIndex={activeTabId === i ? '0' : '-1'}
                  aria-selected={activeTabId === i ? true : false}
                  aria-controls={`panel-${i}`}
                >
                  {tabLabel(company, title, companies)}
                </StyledTabButton>
              );
            })}
        </StyledTabList>

        <StyledTabPanels>
          {jobsData &&
            jobsData.map(({ node }, i) => {
              const { frontmatter, html } = node;
              const { title, url, company, range, location } = frontmatter;

              return (
                <StyledTabPanel
                  key={i}
                  id={`panel-${i}`}
                  role="tabpanel"
                  tabIndex={activeTabId === i ? '0' : '-1'}
                  aria-labelledby={`tab-${i}`}
                  aria-hidden={activeTabId !== i}
                  hidden={activeTabId !== i}
                >
                  <h3>
                    <span>{title}</span>{' '}
                    <span className="company">@ {url ? <a href={url}>{company}</a> : company}</span>
                  </h3>

                  <p className="range">
                    {range}
                    {location ? ` · ${location}` : ''}
                  </p>

                  <div dangerouslySetInnerHTML={{ __html: html }} />
                </StyledTabPanel>
              );
            })}
        </StyledTabPanels>
      </div>
    </StyledJobsSection>
  );
};

export default Jobs;
