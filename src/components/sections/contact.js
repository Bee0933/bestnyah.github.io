import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { srConfig, email } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';
import { IconMail } from '@components/icons';

const StyledContactSection = styled.section`
  max-width: 600px;
  margin: 0 auto;
  padding-top: 130px;
  text-align: center;

  @media (max-width: 640px) {
    padding-top: 96px;
  }

  .overline {
    margin: 0 0 14px;
    ${({ theme }) => theme.mixins.label};
    color: var(--accent);
  }

  .title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 72px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: 0.005em;
    text-transform: uppercase;

    @media (max-width: 640px) {
      font-size: clamp(48px, 15vw, 64px);
    }
  }

  .text {
    margin: 18px 0 34px;
    color: var(--muted);

    @media (max-width: 640px) {
      font-size: 15px;
    }
  }

  .email-link {
    ${({ theme }) => theme.mixins.bigButton};

    svg {
      width: 18px;
      height: 18px;
    }
  }
`;

const Contact = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  return (
    <StyledContactSection id="contact" ref={revealContainer}>
      <p className="overline">What’s next?</p>

      <h2 className="title">Get in touch</h2>

      <p className="text">
        I’m open to remote Data Engineering roles. If you’re hiring, have a question, or want to
        talk about a data project, my inbox is open.
      </p>

      <a className="email-link" href={`mailto:${email}`}>
        <IconMail />
        Say hello
      </a>
    </StyledContactSection>
  );
};

export default Contact;
