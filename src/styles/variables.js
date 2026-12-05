import { css } from 'styled-components';

const variables = css`
  :root {
    /* Soft Blocks: milky cream background, white surfaces, forest green accent. */
    --bg: #f3f1ea; /* page background */
    --surface: #ffffff; /* cards, buttons, image frames */
    --ink: #1f2a24; /* headings and strong text */
    --muted: #4a564f; /* body text */
    --muted-2: #8e9a92; /* second hero line, quiet labels */
    --line: #e5e1d6; /* hairlines */
    --line-strong: #d3cec0; /* borders on buttons and tabs */
    --accent: #2f6b4f; /* forest green */
    --soft: #dce8d5; /* pale green fills */
    --tint: #cfe0c6; /* green wash laid over images */
    --btn-bg: #1f3a2e; /* dark green button */
    --btn-ink: #f3f1ea;

    /* Older names from the original template, mapped onto the palette above
       so the archive, blog and 404 pages follow the new look too. */
    --dark-navy: var(--btn-bg);
    --navy: var(--bg);
    --light-navy: var(--surface);
    --lightest-navy: var(--line-strong);
    --navy-shadow: rgba(31, 42, 36, 0.12);
    --dark-slate: var(--muted-2);
    --slate: var(--muted);
    --light-slate: var(--muted);
    --lightest-slate: var(--ink);
    --white: var(--ink);
    --green: var(--accent);
    --green-tint: var(--soft);
    --accent-ink: var(--btn-ink);
    --pink: #b4471c;
    --blue: #2563eb;

    --font-display: 'Anton', 'Impact', 'Arial Narrow', sans-serif; /* big uppercase headings */
    --font-sans: 'Geist', -apple-system, system-ui, sans-serif;
    --font-mono: 'Geist', -apple-system, system-ui, sans-serif; /* small labels */
    --font-code: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; /* real code only */

    --fz-xxs: 12px;
    --fz-xs: 13px;
    --fz-sm: 14px;
    --fz-md: 15.5px;
    --fz-lg: 16px;
    --fz-xl: 18px;
    --fz-xxl: 20px;
    --fz-heading: 26px;

    --btn-r: 14px;
    --card-r: 0; /* panels and cards: square corners */
    --img-r: 0; /* image frames: square corners */
    --border-radius: 0;
    --nav-height: 66px;
    --nav-scroll-height: 66px;

    --easing: cubic-bezier(0.645, 0.045, 0.355, 1);
    --transition: all 0.25s cubic-bezier(0.645, 0.045, 0.355, 1);
  }
`;

export default variables;
