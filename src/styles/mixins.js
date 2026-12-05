import { css } from 'styled-components';

// Outlined button (used by older pages such as the 404 and the blog)
const button = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  color: var(--ink);
  background-color: transparent;
  border: 1px solid var(--line-strong);
  border-radius: var(--btn-r);
  font-family: var(--font-sans);
  font-size: var(--fz-sm);
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  cursor: pointer;
  transition: var(--transition);

  &:hover,
  &:focus-visible {
    color: var(--accent);
    border-color: var(--accent);
    transform: translateY(-1px);
    outline: none;
  }
  &:after {
    display: none !important;
  }
`;

// Solid dark green button
const bigButton = css`
  ${button};
  color: var(--btn-ink);
  background-color: var(--btn-bg);
  border-color: var(--btn-bg);

  &:hover,
  &:focus-visible {
    color: var(--btn-ink);
    border-color: var(--btn-bg);
  }
`;

const mixins = {
  flexCenter: css`
    display: flex;
    justify-content: center;
    align-items: center;
  `,

  flexBetween: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
  `,

  link: css`
    display: inline-block;
    text-decoration: none;
    text-decoration-skip-ink: auto;
    color: inherit;
    position: relative;
    transition: var(--transition);
    &:hover,
    &:active,
    &:focus {
      color: var(--accent);
      outline: 0;
    }
  `,

  inlineLink: css`
    display: inline;
    text-decoration: none;
    color: var(--accent);
    border-bottom: 1px solid rgba(47, 107, 79, 0.4);
    transition: var(--transition);
    &:hover,
    &:focus,
    &:active {
      color: var(--accent);
      border-bottom-color: var(--accent);
      outline: 0;
    }
  `,

  button,

  ghostButton: button,

  smallButton: css`
    ${button};
    height: 36px;
    padding: 0 15px;
    font-size: var(--fz-xs);
  `,

  bigButton,

  // Round icon button (GitHub, LinkedIn, Medium, email)
  iconButton: css`
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    background: var(--surface);
    color: var(--muted);
    transition: color 0.2s, border-color 0.2s, transform 0.2s;

    svg {
      width: 18px;
      height: 18px;
    }

    &:hover,
    &:focus-visible {
      color: var(--accent);
      border-color: var(--accent);
      transform: translateY(-2px);
    }
  `,

  boxShadow: css`
    box-shadow: 0 10px 30px -18px var(--navy-shadow);
    transition: var(--transition);

    &:hover,
    &:focus {
      box-shadow: 0 18px 30px -18px var(--navy-shadow);
    }
  `,

  fancyList: css`
    padding: 0;
    margin: 0;
    list-style: none;
    font-size: var(--fz-md);
    li {
      position: relative;
      padding-left: 22px;
      margin-bottom: 12px;
      &:before {
        content: '▹';
        position: absolute;
        left: 0;
        color: var(--accent);
      }
    }
  `,

  // Small uppercase label (overlines, skill group names)
  label: css`
    font-family: var(--font-sans);
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  `,

  resetList: css`
    list-style: none;
    padding: 0;
    margin: 0;
  `,
};

export default mixins;
