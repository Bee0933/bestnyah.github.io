import React, { useEffect, useRef } from 'react';
import { StaticImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import { srConfig, medium } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const StyledAboutSection = styled.section`
  .inner {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 40px 64px;

    @media (max-width: 640px) {
      gap: 28px;
    }
  }
`;

const StyledText = styled.div`
  flex: 3 1 480px;
  min-width: 0;

  p {
    margin: 0 0 16px;
    color: var(--muted);
  }

  ul.skills-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
    gap: 16px 32px;
    margin: 22px 0 0;
    padding: 0;
    list-style: none;

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
      gap: 14px;
    }

    li {
      position: relative;
      padding-left: 20px;

      &:before {
        content: '▹';
        position: absolute;
        left: 0;
        top: -1px;
        color: var(--accent);
        font-size: 14px;
      }
    }

    b {
      display: block;
      margin-bottom: 3px;
      color: var(--ink);
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.02em;
    }

    span {
      display: block;
      color: var(--muted);
      font-size: 13.5px;
      line-height: 1.55;
    }
  }
`;

const StyledPic = styled.div`
  position: relative;
  flex: 1 1 240px;
  max-width: 300px;
  margin: 0 14px 14px 0;

  @media (max-width: 640px) {
    max-width: 250px;
    margin: 4px auto 14px;
  }

  /* offset outline behind the photo */
  &:before {
    content: '';
    position: absolute;
    inset: 0;
    transform: translate(14px, 14px);
    border: 1.5px solid var(--accent);
    border-radius: var(--img-r);
    transition: transform 0.25s;
  }

  &:hover:before {
    transform: translate(9px, 9px);
  }

  .wrapper {
    position: relative;
    z-index: 1;
    border-radius: var(--img-r);
    overflow: hidden;
  }

  .img {
    display: block;
    aspect-ratio: 4 / 5;

    img {
      object-fit: cover;
    }
  }
`;

const skills = [
  ['Languages', 'Python, SQL, Go, Bash'],
  ['Orchestration', 'Apache Airflow, Prefect, dbt, AWS Glue, Airbyte, Fivetran, dltHub'],
  [
    'Streaming & Processing',
    'Apache Spark, Apache Kafka, Debezium, AWS Lambda, SQS, SNS, EMR, Pandas',
  ],
  [
    'Storage & Warehousing',
    'Snowflake, BigQuery, Redshift, Apache Iceberg, S3, Athena, PostgreSQL',
  ],
  [
    'Cloud & DevOps',
    'AWS, Google Cloud (GCP), Terraform, Ansible, Docker, Kubernetes, Helm, GitHub Actions, Jenkins',
  ],
  ['Quality & Observability', 'Prometheus, Grafana, Loki, pydantic, Pytest, SQLFluff'],
  ['Modeling & BI', 'Dimensional Modeling, Data Warehouse Design, Looker, Tableau'],
  ['APIs & AI', 'FastAPI, LangChain, LangGraph, OpenAI API, Claude API'],
];

const About = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  return (
    <StyledAboutSection id="about" ref={revealContainer}>
      <h2 className="numbered-heading">About me</h2>

      <div className="inner">
        <StyledText>
          <div>
            <p>
              I’m a Data Engineer based in Lagos, Nigeria, working remotely with teams in the US and
              worldwide. I build production data platforms on AWS and GCP: batch and streaming ETL,
              lakehouse storage on Apache Iceberg, and the data quality checks and monitoring that
              keep pipelines reliable.
            </p>

            <p>
              I’m currently a Data Engineer at <a href="https://skywardops.com/">SkywardOps</a>,
              where I build event-driven pipelines that deliver sub-minute data freshness for
              business-critical dashboards, run Apache Iceberg tables on AWS Glue Catalog, and pair
              rule-based logic with LLM extraction where accuracy matters.
            </p>

            <p>
              Before that, at Sabino LLC, I reduced processing time by 60% across 15+ sources, held
              99.8% uptime, and cut data incident resolution time by 75%. I have also delivered data
              work for 15+ freelance clients and built extraction pipelines across 50+ sources at
              Newswise.
            </p>

            <p>
              Beyond client work, I have guided MSc and PhD students in machine learning at the
              University of Uyo, mentored intern teams, contributed to Prefect’s open-source
              recipes, and I write{' '}
              <a href={medium} target="_blank" rel="noreferrer">
                technical articles
              </a>
              . Here are the tools I use most:
            </p>
          </div>

          <ul className="skills-list">
            {skills.map(([group, tools]) => (
              <li key={group}>
                <b>{group}</b>
                <span>{tools}</span>
              </li>
            ))}
          </ul>
        </StyledText>

        <StyledPic>
          <div className="wrapper tint">
            <StaticImage
              className="img"
              src="../../images/me2.jpg"
              width={600}
              quality={95}
              formats={['AUTO', 'WEBP', 'AVIF']}
              alt="Portrait of Best Nyah"
            />
          </div>
        </StyledPic>
      </div>
    </StyledAboutSection>
  );
};

export default About;
