import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'gatsby';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { navLinks } from '@config';
import { KEY_CODES } from '@utils';
import { useOnClickOutside } from '@hooks';
import { IconLogo } from '@components/icons';

const StyledHeader = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  width: 100%;
  background-color: rgba(243, 241, 234, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);
`;

const StyledNav = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  max-width: 1100px;
  min-height: var(--nav-height);
  margin: 0 auto;
  padding: 0 32px;

  @media (max-width: 820px) {
    min-height: 60px;
  }
  @media (max-width: 640px) {
    padding: 0 20px;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 11px;
    color: var(--ink);
    font-family: var(--font-display);
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: -0.01em;
    white-space: nowrap;

    svg {
      width: 30px;
      height: 30px;
      flex: 0 0 auto;
    }

    &:hover,
    &:focus {
      color: var(--ink);
    }
  }
`;

const StyledMenuButton = styled.button`
  display: none;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  background: var(--surface);

  @media (max-width: 820px) {
    display: inline-flex;
  }

  span {
    display: block;
    width: 16px;
    height: 1.6px;
    background: var(--ink);
    transition: transform 0.2s;
  }

  &[aria-expanded='true'] {
    span:first-child {
      transform: translateY(3.3px) rotate(45deg);
    }
    span:last-child {
      transform: translateY(-3.3px) rotate(-45deg);
    }
  }
`;

const StyledLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 26px;
  font-size: var(--fz-sm);
  color: var(--muted);

  a:hover,
  a:focus {
    color: var(--accent);
  }

  .resume-button {
    ${({ theme }) => theme.mixins.bigButton};
    height: 36px;
    padding: 0 15px;
    font-size: var(--fz-xs);

    &:hover,
    &:focus {
      color: var(--btn-ink);
    }
  }

  @media (max-width: 820px) {
    display: ${({ menuOpen }) => (menuOpen ? 'flex' : 'none')};
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    padding: 4px 32px 22px;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
    box-shadow: 0 22px 30px -24px rgba(0, 0, 0, 0.25);

    a {
      padding: 13px 0;
      font-size: var(--fz-md);
      border-bottom: 1px solid var(--line);
    }

    .resume-button {
      margin-top: 18px;
      height: 44px;
      padding: 0 20px;
      font-size: var(--fz-sm);
    }
  }

  @media (max-width: 640px) {
    padding: 4px 20px 22px;
  }
`;

const Nav = ({ isHome }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useOnClickOutside(headerRef, () => setMenuOpen(false));

  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === KEY_CODES.ESCAPE || e.key === KEY_CODES.ESCAPE_IE11) {
        setMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 820) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const logoInner = (
    <>
      <IconLogo />
      Best Nyah
    </>
  );

  return (
    <StyledHeader ref={headerRef}>
      <StyledNav>
        {isHome ? (
          <a className="logo" href="/" aria-label="Best Nyah, home">
            {logoInner}
          </a>
        ) : (
          <Link className="logo" to="/" aria-label="Best Nyah, home">
            {logoInner}
          </Link>
        )}

        <StyledMenuButton
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
        </StyledMenuButton>

        <StyledLinks id="site-nav" menuOpen={menuOpen} aria-label="Main">
          {navLinks &&
            navLinks.map(({ url, name }, i) => (
              <Link key={i} to={url} onClick={closeMenu}>
                {name}
              </Link>
            ))}
          <a
            className="resume-button"
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
          >
            Resume
          </a>
        </StyledLinks>
      </StyledNav>
    </StyledHeader>
  );
};

Nav.propTypes = {
  isHome: PropTypes.bool,
};

export default Nav;
