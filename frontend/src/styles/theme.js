// Design tokens shared by every styled component (available as props.theme)
const theme = {
  colors: {
    bg: '#120f0d',
    surface: '#1c1815',
    surfaceHover: '#26211d',
    border: '#332c26',
    text: '#f4ece3',
    muted: '#a89a8c',
    accent: '#e8794a',
    accentSoft: 'rgba(232, 121, 74, 0.14)',
    success: '#6cc08b',
    danger: '#e0625a',
  },
  // One color per story category, used for cards, badges and map pins
  categories: {
    food: { label: 'Food', color: '#e8794a' },
    history: { label: 'History', color: '#f0b84a' },
    culture: { label: 'Culture', color: '#4fb3a9' },
  },
  fonts: {
    heading: "Georgia, 'Times New Roman', serif",
    body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  radius: '16px',
  maxWidth: '1120px',
  shadow: '0 18px 40px rgba(0, 0, 0, 0.35)',
  breakpoint: '720px',
};

export default theme;
