import React from 'react';
import styled from 'styled-components';
import { Icon } from '@components/icons';
import { socialMedia, email } from '@config';

const StyledFooter = styled.footer`
  width: 100%;
  max-width: 1100px;
  margin: 120px auto 0;
  padding: 0 32px;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.6;

  @media (max-width: 640px) {
    margin-top: 80px;
    padding: 0 20px;
  }

  .inner {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 26px 0 40px;
    border-top: 1px solid var(--line);

    @media (max-width: 640px) {
      flex-direction: column;
      align-items: flex-start;
    }
  }

  .credit {
    display: flex;
    flex-direction: column;
    gap: 6px;

    a {
      display: inline;
      text-decoration: underline;
      text-underline-offset: 2px;

      &:hover,
      &:focus {
        color: var(--accent);
      }
    }
  }

  .social {
    display: flex;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;

    a {
      ${({ theme }) => theme.mixins.iconButton};
      width: 34px;
      height: 34px;

      svg {
        width: 16px;
        height: 16px;
      }
    }
  }
`;

const Footer = () => {
  const links = [
    ...socialMedia.map(({ name, label, url }) => ({ icon: name, label: label || name, url })),
    { icon: 'Mail', label: 'Email', url: `mailto:${email}` },
  ];

  return (
    <StyledFooter>
      <div className="inner">
        <div className="credit">
          <span>© {new Date().getFullYear()} Best Nyah · Lagos, NG</span>
          <span>
            Based on the original design by <a href="https://brittanychiang.com">Brittany Chiang</a>{' '}
            (<a href="https://github.com/bchiang7/v4">v4</a>), redesigned by Best Nyah
          </span>
        </div>

        <ul className="social">
          {links.map(({ icon, label, url }) => (
            <li key={label}>
              <a href={url} aria-label={label} title={label}>
                <Icon name={icon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </StyledFooter>
  );
};

export default Footer;
