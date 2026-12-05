import Link from 'next/link';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import { Container } from './components/ui';

const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 1100;
  backdrop-filter: blur(12px);
  background: rgba(18, 15, 13, 0.78);
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
`;

const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
`;

const Brand = styled(Link)`
  font-family: ${(p) => p.theme.fonts.heading};
  font-size: 1.25rem;
  font-weight: 700;
  text-decoration: none;

  span { color: ${(p) => p.theme.colors.accent}; }
`;

const Nav = styled.nav`
  display: flex;
  gap: 0.25rem;
`;

const NavLink = styled(Link)`
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  color: ${(p) => (p.$active ? p.theme.colors.text : p.theme.colors.muted)};
  background: ${(p) => (p.$active ? p.theme.colors.accentSoft : 'transparent')};
  transition: color 0.15s ease, background 0.15s ease;

  &:hover { color: ${(p) => p.theme.colors.text}; }
`;

const Main = styled.main`
  min-height: calc(100vh - 64px - 90px);
`;

const Footer = styled.footer`
  padding: 2rem 0;
  border-top: 1px solid ${(p) => p.theme.colors.border};
  color: ${(p) => p.theme.colors.muted};
  font-size: 0.9rem;
`;

const links = [
  { href: '/', label: 'Explore' },
  { href: '/contribute', label: 'Contribute' },
  { href: '/admin', label: 'Moderate' },
];

// Site-wide shell (header, navigation, footer). Wrapped around every page by pages/_app.js.
export default function App({ children }) {
  const { asPath } = useRouter();
  const isActive = (href) => (href === '/' ? asPath === '/' : asPath.startsWith(href));

  return (
    <>
      <Header>
        <Container>
          <Bar>
            <Brand href="/">
              Cultural <span>Roots</span>
            </Brand>
            <Nav aria-label="Main">
              {links.map((l) => (
                <NavLink key={l.href} href={l.href} $active={isActive(l.href)}>
                  {l.label}
                </NavLink>
              ))}
            </Nav>
          </Bar>
        </Container>
      </Header>
      <Main>{children}</Main>
      <Footer>
        <Container>Cultural Roots Explorer · Dynamic cultural storytelling and geospatial mapping.</Container>
      </Footer>
    </>
  );
}
