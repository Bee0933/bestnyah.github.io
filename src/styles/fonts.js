import { css } from 'styled-components';

// Self-hosted fonts (latin), both under the SIL Open Font License.
// Anton for the big uppercase headings, Geist for everything else.
// Files and licences live in static/fonts.
const Fonts = css`
  @font-face {
    font-family: 'Anton';
    src: url('/fonts/anton.woff2') format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }
  @font-face {
    font-family: 'Geist';
    src: url('/fonts/geist.woff2') format('woff2');
    font-weight: 300 700;
    font-style: normal;
    font-display: swap;
  }
`;

export default Fonts;
