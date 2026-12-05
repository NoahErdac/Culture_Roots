import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html { scroll-behavior: smooth; }

  body {
    margin: 0;
    min-height: 100vh;
    background-color: ${(p) => p.theme.colors.bg};
    background-image:
      radial-gradient(900px 500px at 85% -10%, rgba(232, 121, 74, 0.12), transparent 60%),
      radial-gradient(700px 400px at -10% 20%, rgba(79, 179, 169, 0.09), transparent 60%);
    background-repeat: no-repeat;
    color: ${(p) => p.theme.colors.text};
    font-family: ${(p) => p.theme.fonts.body};
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3 {
    margin: 0;
    font-family: ${(p) => p.theme.fonts.heading};
    line-height: 1.15;
    letter-spacing: -0.01em;
  }

  p { margin: 0; }
  a { color: inherit; }

  ::selection { background: ${(p) => p.theme.colors.accent}; color: #120f0d; }

  :focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }

  /* ---- Map (Leaflet) ---- */
  .leaflet-container {
    font-family: inherit;
    background: #0e0c0b;
  }
  .leaflet-popup-content-wrapper {
    background: ${(p) => p.theme.colors.surface};
    color: ${(p) => p.theme.colors.text};
    border-radius: 12px;
    box-shadow: ${(p) => p.theme.shadow};
  }
  .leaflet-popup-tip { background: ${(p) => p.theme.colors.surface}; }
  .leaflet-popup-content { margin: 12px 16px; }
  .leaflet-container a.cr-popup-link {
    color: ${(p) => p.theme.colors.accent};
    font-weight: 600;
    text-decoration: none;
  }

  /* Custom pulsing map pin (a div, so no image files are needed) */
  .cr-pin span {
    display: block;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #ffb184, ${(p) => p.theme.colors.accent});
    border: 2px solid #fff4e8;
    box-shadow: 0 0 0 0 rgba(232, 121, 74, 0.6);
    animation: cr-pulse 2.2s infinite;
  }

    /* Turns the standard OpenStreetMap tiles into a dark map */
  .cr-tiles {
    filter: invert(1) hue-rotate(180deg) brightness(0.9) contrast(0.95) saturate(0.7);
  }
    
  @keyframes cr-pulse {
    0%   { box-shadow: 0 0 0 0 rgba(232, 121, 74, 0.55); }
    70%  { box-shadow: 0 0 0 16px rgba(232, 121, 74, 0); }
    100% { box-shadow: 0 0 0 0 rgba(232, 121, 74, 0); }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  }
`;

export default GlobalStyle;
