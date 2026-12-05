import { css } from 'styled-components';

// Self-hosted variable fonts (latin), all under the SIL Open Font License.
// Files and licences live in static/fonts.
const Fonts = css`
  @font-face {
    font-family: 'Plus Jakarta Sans';
    src: url('/fonts/plus-jakarta-sans.woff2') format('woff2');
    font-weight: 500 700;
    font-style: normal;
    font-display: swap;
  }
  @font-face {
    font-family: 'Manrope';
    src: url('/fonts/manrope.woff2') format('woff2');
    font-weight: 400 600;
    font-style: normal;
    font-display: swap;
  }
  @font-face {
    font-family: 'JetBrains Mono';
    src: url('/fonts/jetbrains-mono.woff2') format('woff2');
    font-weight: 400 500;
    font-style: normal;
    font-display: swap;
  }
`;

export default Fonts;
