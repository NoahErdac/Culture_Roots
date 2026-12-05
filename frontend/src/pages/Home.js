import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import styled from 'styled-components';
import { getCountries } from '../lib/api';
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  fadeUp,
  Lead,
  Notice,
  Section,
  SectionTitle,
  Skeleton,
} from '../components/ui';

// Leaflet needs the browser, so the map is only loaded client-side
const WorldMap = dynamic(() => import('../components/WorldMap'), {
  ssr: false,
  loading: () => <Skeleton $height="440px" />,
});

const Hero = styled.section`
  padding: 5rem 0 2rem;
  animation: ${fadeUp} 0.7s ease both;
`;

const Eyebrow = styled.p`
  color: ${(p) => p.theme.colors.accent};
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 0.8rem;
  margin-bottom: 1rem;
`;

const Title = styled.h1`
  font-size: clamp(2.4rem, 7vw, 4.6rem);
  max-width: 16ch;

  em {
    font-style: italic;
    color: ${(p) => p.theme.colors.accent};
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-top: 2rem;
`;

const SearchBox = styled.input`
  width: 100%;
  max-width: 320px;
  padding: 0.7rem 1.1rem;
  border-radius: 999px;
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font: inherit;

  &::placeholder { color: ${(p) => p.theme.colors.muted}; }
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const Grid = styled.div`
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
`;

const CountryCard = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1.5rem;
  border-radius: ${(p) => p.theme.radius};
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  text-decoration: none;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: ${(p) => p.theme.colors.accent};
    background: ${(p) => p.theme.colors.surfaceHover};
  }

  h3 { font-size: 1.6rem; }
`;

const Snippet = styled.p`
  color: ${(p) => p.theme.colors.muted};
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Badges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: auto;
`;

export default function Home() {
  const [countries, setCountries] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setCountries(await getCountries());
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? countries.filter((c) => c.name.toLowerCase().includes(q)) : countries;
  }, [countries, query]);

  return (
    <>
      <Container>
        <Hero>
          <Eyebrow>Stories from the people who live them</Eyebrow>
          <Title>
            Where we come from, <em>in our own words.</em>
          </Title>
          <Lead style={{ marginTop: '1.25rem', fontSize: '1.1rem' }}>
            Real food, history and everyday culture, shared by the communities behind them and pinned to the
            map so you can find them near you.
          </Lead>
          <Actions>
            <ButtonLink href="/contribute">Share your story</ButtonLink>
            <ButtonLink href="#explore" $variant="ghost">
              Explore the map
            </ButtonLink>
          </Actions>
        </Hero>

        <Section id="explore">
          {status === 'loading' && <Skeleton $height="440px" />}
          {status === 'ready' && <WorldMap countries={countries} />}
          {status === 'error' && (
            <Notice $tone="error">
              <strong>Couldn't load the stories.</strong> {error}{' '}
              <Button $variant="ghost" onClick={load} style={{ marginLeft: '0.5rem', padding: '0.35rem 1rem' }}>
                Try again
              </Button>
            </Notice>
          )}
        </Section>

        <Section>
          <Toolbar>
            <div>
              <SectionTitle>Browse by country</SectionTitle>
              <Lead>
                {status === 'ready'
                  ? `${countries.length} ${countries.length === 1 ? 'country' : 'countries'} with approved stories`
                  : 'Loading…'}
              </Lead>
            </div>
            <SearchBox
              type="search"
              placeholder="Search countries"
              aria-label="Search countries"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Toolbar>

          {status === 'loading' && (
            <Grid>
              <Skeleton $height="200px" />
              <Skeleton $height="200px" />
              <Skeleton $height="200px" />
            </Grid>
          )}

          {status === 'ready' && visible.length === 0 && (
            <Notice>
              {countries.length === 0
                ? 'No stories have been approved yet. Be the first to share one.'
                : `No countries match “${query}”.`}
            </Notice>
          )}

          {status === 'ready' && visible.length > 0 && (
            <Grid>
              {visible.map((c) => (
                <CountryCard key={c.id} href={`/country/${c.id}`}>
                  <h3>{c.name}</h3>
                  <Snippet>{c.culture_narrative}</Snippet>
                  <Badges>
                    <Badge $color="#e8794a">Food</Badge>
                    <Badge $color="#f0b84a">History</Badge>
                    <Badge $color="#4fb3a9">Culture</Badge>
                  </Badges>
                </CountryCard>
              ))}
            </Grid>
          )}
        </Section>
      </Container>
    </>
  );
}
