import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styled, { useTheme } from 'styled-components';
import { getCountry } from '../lib/api';
import { ButtonLink, Container, fadeUp, Notice, Section, Skeleton } from '../components/ui';
import StoryCard from '../components/StoryCard';

const WorldMap = dynamic(() => import('../components/WorldMap'), {
  ssr: false,
  loading: () => <Skeleton $height="300px" />,
});

const Back = styled(Link)`
  display: inline-block;
  margin-top: 2rem;
  color: ${(p) => p.theme.colors.muted};
  text-decoration: none;

  &:hover { color: ${(p) => p.theme.colors.text}; }
`;

const Heading = styled.h1`
  margin-top: 1rem;
  font-size: clamp(2.4rem, 7vw, 4.4rem);
  animation: ${fadeUp} 0.6s ease both;
`;

const Stories = styled.div`
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
`;

const MapWrap = styled.div`
  margin: 2rem 0 0.5rem;
`;

export default function CountryView() {
  const router = useRouter();
  const theme = useTheme();
  // /country/:id is rewritten to this page; fall back to the visible URL if the query is empty
  const id = router.query.id || (router.asPath.match(/^\/country\/(\d+)/) || [])[1];

  const [country, setCountry] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | notfound | error
  const [error, setError] = useState('');

  useEffect(() => {
    if (!router.isReady) return undefined;
    let cancelled = false;

    setStatus('loading');
    getCountry(id)
      .then((data) => {
        if (cancelled) return;
        setCountry(data);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404) {
          setStatus('notfound');
        } else {
          setError(err.message);
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [router.isReady, id]);

  return (
    <Container>
      <Back href="/">← All countries</Back>

      {status === 'loading' && (
        <Section>
          <Skeleton $height="60px" />
          <div style={{ height: '1.5rem' }} />
          <Skeleton $height="300px" />
        </Section>
      )}

      {status === 'notfound' && (
        <Section>
          <Notice>That country isn't on the map yet, or hasn't been approved.</Notice>
          <div style={{ marginTop: '1.25rem' }}>
            <ButtonLink href="/">Back to the map</ButtonLink>
          </div>
        </Section>
      )}

      {status === 'error' && (
        <Section>
          <Notice $tone="error">{error}</Notice>
        </Section>
      )}

      {status === 'ready' && country && (
        <>
          <Head>
            <title>{country.name} · Cultural Roots Explorer</title>
          </Head>
          <Heading>{country.name}</Heading>

          <MapWrap>
            <WorldMap countries={[country]} height="300px" />
          </MapWrap>

          <Section>
            <Stories>
              <StoryCard
                category={theme.categories.food}
                narrative={country.food_narrative}
                place={country.food_query}
                mapUrl={country.food_map_url}
              />
              <StoryCard
                category={theme.categories.history}
                narrative={country.history_narrative}
                place={country.history_query}
                mapUrl={country.history_map_url}
              />
              <StoryCard
                category={theme.categories.culture}
                narrative={country.culture_narrative}
                place={country.culture_query}
                mapUrl={country.culture_map_url}
              />
            </Stories>
          </Section>
        </>
      )}
    </Container>
  );
}
