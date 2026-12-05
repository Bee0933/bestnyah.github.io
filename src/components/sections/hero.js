import React, { useState, useEffect } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import styled from 'styled-components';
import { medium } from '@config';
import { usePrefersReducedMotion } from '@hooks';
import { IconArrowUpRight, IconMedium } from '@components/icons';

const StyledHeroSection = styled.section`
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: calc(100vh - var(--nav-height));
  max-height: 860px;
  padding: 72px 0;

  @media (max-width: 820px) {
    min-height: 0;
    max-height: none;
    padding: 80px 0 56px;
  }
  @media (max-width: 640px) {
    padding: 56px 0 36px;
  }

  .hi {
    ${({ theme }) => theme.mixins.label};
    margin: 0 0 18px;
    color: var(--accent);
    font-size: 12.5px;

    @media (max-width: 640px) {
      margin-bottom: 12px;
    }
  }

  .name,
  .tag {
    font-family: var(--font-display);
    font-weight: 400;
    text-transform: uppercase;
    letter-spacing: 0.005em;
    line-height: 1;
  }

  .name {
    margin: 0;
    font-size: 84px;

    @media (max-width: 640px) {
      font-size: clamp(56px, 17vw, 76px);
    }
  }

  .tag {
    margin: 10px 0 0;
    color: var(--muted-2);
    font-size: 46px;

    @media (max-width: 640px) {
      margin-top: 8px;
      font-size: clamp(30px, 9.4vw, 42px);
    }
  }

  .intro {
    max-width: 560px;
    margin: 26px 0 0;
    color: var(--muted);
    font-size: 16px;
    line-height: 1.7;

    @media (max-width: 640px) {
      margin-top: 20px;
      font-size: 15px;
    }
  }

  .cta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 34px;

    @media (max-width: 640px) {
      margin-top: 26px;

      a {
        flex: 1 1 auto;
      }
    }

    svg {
      width: 17px;
      height: 17px;
      flex: 0 0 auto;
    }
  }

  .resume-link {
    ${({ theme }) => theme.mixins.bigButton};
  }

  .blog-link {
    ${({ theme }) => theme.mixins.ghostButton};

    svg {
      width: 18px;
      height: 18px;
    }
  }

  .mets {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 40px;
    max-width: 720px;
    margin-top: 52px;
    padding-top: 24px;
    border-top: 1px solid var(--line);

    @media (max-width: 640px) {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px 20px;
      margin-top: 40px;
    }

    b {
      display: block;
      color: var(--ink);
      font-family: var(--font-display);
      font-size: 32px;
      font-weight: 400;
      line-height: 1.2;
      letter-spacing: 0.01em;
    }

    span {
      font-size: 12.5px;
      color: var(--muted);
    }
  }
`;

const metrics = [
  ['60%', 'faster processing'],
  ['99.8%', 'uptime'],
  ['75%', 'faster incident fixes'],
  ['40%', 'lower infra cost'],
];

const Hero = () => {
  const [isMounted, setIsMounted] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const timeout = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(timeout);
  }, []);

  const one = <p className="hi">Hi, I’m</p>;
  const two = <h1 className="name">Best Nyah.</h1>;
  const three = <h2 className="tag">I build reliable data platforms.</h2>;
  const four = (
    <p className="intro">
      Data Engineer with 5 years of experience building production data platforms on AWS and GCP,
      from batch and streaming ETL to Apache Iceberg lakehouse storage. Based in Nigeria, working
      remotely.
    </p>
  );
  const five = (
    <div className="cta">
      <a className="resume-link" href="/resume.pdf" target="_blank" rel="noopener noreferrer">
        View my resume
        <IconArrowUpRight />
      </a>
      <a className="blog-link" href={medium} target="_blank" rel="noopener noreferrer">
        <IconMedium />
        Read my blog on Medium
      </a>
    </div>
  );
  const six = (
    <div className="mets">
      {metrics.map(([value, label]) => (
        <div key={label}>
          <b>{value}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );

  const items = [one, two, three, four, five, six];

  return (
    <StyledHeroSection id="top">
      {prefersReducedMotion ? (
        <>
          {items.map((item, i) => (
            <div key={i}>{item}</div>
          ))}
        </>
      ) : (
        <TransitionGroup component={null}>
          {isMounted &&
            items.map((item, i) => (
              <CSSTransition key={i} classNames="fadeup" timeout={600}>
                <div style={{ transitionDelay: `${i * 80}ms` }}>{item}</div>
              </CSSTransition>
            ))}
        </TransitionGroup>
      )}
    </StyledHeroSection>
  );
};

export default Hero;
