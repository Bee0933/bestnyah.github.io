import { createGlobalStyle } from 'styled-components';
import fonts from './fonts';
import variables from './variables';
import TransitionStyles from './TransitionStyles';
import PrismStyles from './PrismStyles';

const GlobalStyle = createGlobalStyle`
  ${fonts};
  ${variables};

  html {
    box-sizing: border-box;
    width: 100%;
    scroll-behavior: smooth;
  }

  *,
  *:before,
  *:after {
    box-sizing: inherit;
  }

  ::selection {
    background-color: var(--soft);
    color: var(--ink);
  }

  /* Provide basic, default focus styles.*/
  :focus {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  /*
    Remove default focus styles for mouse users ONLY if
    :focus-visible is supported on this platform.
  */
  :focus:not(:focus-visible) {
    outline: none;
    outline-offset: 0px;
  }

  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  /* Scrollbar Styles */
  html {
    scrollbar-width: thin;
    scrollbar-color: var(--line-strong) var(--bg);
  }
  body::-webkit-scrollbar {
    width: 12px;
  }
  body::-webkit-scrollbar-track {
    background: var(--bg);
  }
  body::-webkit-scrollbar-thumb {
    background-color: var(--line-strong);
    border: 3px solid var(--bg);
    border-radius: 10px;
  }

  body {
    margin: 0;
    width: 100%;
    min-height: 100%;
    overflow-x: hidden;
    -moz-osx-font-smoothing: grayscale;
    -webkit-font-smoothing: antialiased;
    background-color: var(--bg);
    color: var(--muted);
    font-family: var(--font-sans);
    font-size: var(--fz-md);
    line-height: 1.65;

    &.hidden {
      overflow: hidden;
    }
  }

  #root {
    min-height: 100vh;
    display: grid;
    grid-template-rows: 1fr auto;
    grid-template-columns: 100%;
  }

  main {
    margin: 0 auto;
    width: 100%;
    max-width: 1100px;
    min-height: 100vh;
    padding: 90px 32px 0;

    @media (max-width: 640px) {
      padding: 60px 20px 0;
    }

    &.fillHeight {
      padding: 0 32px;

      @media (max-width: 640px) {
        padding: 0 20px;
      }
    }
  }

  section {
    margin: 0 auto;
    padding: 110px 0 0;
    scroll-margin-top: 76px;

    @media (max-width: 640px) {
      padding: 80px 0 0;
    }
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 0 0 10px 0;
    font-family: var(--font-display);
    font-weight: 700;
    color: var(--ink);
    letter-spacing: -0.02em;
    line-height: 1.15;
  }

  .big-heading {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.05;
    font-size: clamp(40px, 8vw, 60px);
  }

  .medium-heading {
    margin: 0;
    font-size: clamp(32px, 7vw, 46px);
  }

  /* Section heading with a thin line after it */
  .numbered-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    position: relative;
    margin: 0 0 40px;
    width: 100%;
    font-family: var(--font-display);
    font-size: var(--fz-heading);
    font-weight: 700;
    letter-spacing: -0.03em;
    white-space: nowrap;

    &:after {
      content: '';
      display: block;
      flex: 0 1 280px;
      height: 1px;
      margin-left: 10px;
      background-color: var(--line-strong);
    }

    @media (max-width: 820px) {
      white-space: normal;
    }
    @media (max-width: 640px) {
      font-size: 24px;
      margin-bottom: 26px;

      &:after {
        display: none;
      }
    }
  }

  img,
  svg,
  .gatsby-image-wrapper {
    width: 100%;
    max-width: 100%;
    vertical-align: middle;
  }

  img[alt=""],
  img:not([alt]) {
    filter: blur(5px);
  }

  svg {
    width: 100%;
    height: 100%;
    fill: currentColor;
    vertical-align: middle;

    &.feather {
      fill: none;
    }
  }

  a {
    display: inline-block;
    text-decoration: none;
    text-decoration-skip-ink: auto;
    color: inherit;
    position: relative;
    transition: var(--transition);

    &:hover,
    &:focus {
      color: var(--accent);
    }

    &.inline-link {
      ${({ theme }) => theme.mixins.inlineLink};
    }
  }

  button {
    cursor: pointer;
    border: 0;
    border-radius: 0;
  }

  input, textarea {
    border-radius: 0;
    outline: 0;

    &:focus {
      outline: 0;
    }
    &:focus,
    &:active {
      &::placeholder {
        opacity: 0.5;
      }
    }
  }

  p {
    margin: 0 0 15px 0;

    &:last-child,
    &:last-of-type {
      margin: 0;
    }

    & > a {
      ${({ theme }) => theme.mixins.inlineLink};
    }

    & > code {
      background-color: var(--soft);
      color: var(--ink);
      font-size: var(--fz-sm);
      border-radius: 6px;
      padding: 0.2em 0.45em;
    }
  }

  ul {
    &.fancy-list {
      ${({ theme }) => theme.mixins.fancyList};
    }
  }

  blockquote {
    border-left: 2px solid var(--accent);
    margin-left: 0px;
    margin-right: 0px;
    padding-left: 1.5rem;

    p {
      font-style: italic;
      font-size: 20px;
    }
  }

  hr {
    background-color: var(--line);
    height: 1px;
    border-width: 0px;
    border-style: initial;
    border-color: initial;
    border-image: initial;
    margin: 1rem;
  }

  code {
    font-family: var(--font-code);
    font-size: var(--fz-sm);
  }

  .skip-to-content {
    ${({ theme }) => theme.mixins.bigButton};
    position: absolute;
    top: auto;
    left: -999px;
    width: 1px;
    height: 1px;
    overflow: hidden;
    z-index: -99;

    &:focus,
    &:active {
      top: 8px;
      left: 8px;
      width: auto;
      height: 44px;
      overflow: auto;
      z-index: 99;
    }
  }

  .overline {
    color: var(--accent);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 400;
  }

  .subtitle {
    color: var(--accent);
    margin: 0 0 20px 0;
    font-size: var(--fz-sm);
    font-family: var(--font-mono);
    font-weight: 400;
    line-height: 1.5;

    @media (max-width: 768px) {
      font-size: var(--fz-xs);
    }

    a {
      ${({ theme }) => theme.mixins.inlineLink};
      line-height: 1.5;
    }
  }

  .breadcrumb {
    display: flex;
    align-items: center;
    margin-bottom: 50px;
    color: var(--accent);

    .arrow {
      display: block;
      margin-right: 10px;
      padding-top: 4px;
    }

    a {
      ${({ theme }) => theme.mixins.inlineLink};
      font-family: var(--font-mono);
      font-size: var(--fz-xs);
      font-weight: 500;
      line-height: 1.5;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }
  }

  .gatsby-image-outer-wrapper {
    height: 100%;
  }

  /* Image covered by a soft green wash; hovering shows the real image. */
  .tint {
    position: relative;
    overflow: hidden;
    background: var(--surface);

    img {
      transition: filter 0.35s, transform 0.35s;
      filter: grayscale(1) contrast(1.02);
    }

    &:after {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--tint);
      mix-blend-mode: multiply;
      transition: opacity 0.35s;
      pointer-events: none;
    }

    &:hover,
    &:focus-within {
      img {
        filter: none;
      }
      &:after {
        opacity: 0;
      }
    }

    /* Phones have no hover, so show the real image there */
    @media (hover: none) {
      img {
        filter: none;
      }
      &:after {
        opacity: 0;
      }
    }
  }

  ${TransitionStyles};

  ${PrismStyles};
`;

export default GlobalStyle;
