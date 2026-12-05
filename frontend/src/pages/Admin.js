import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import styled, { useTheme } from 'styled-components';
import { getPending, reviewEntry } from '../lib/api';
import { Badge, Button, Container, Lead, Notice, Section, SectionTitle, Skeleton } from '../components/ui';

const TokenRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 1.5rem 0;
`;

const TokenInput = styled.input`
  flex: 1;
  min-width: 220px;
  max-width: 360px;
  padding: 0.7rem 1.1rem;
  border-radius: 999px;
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  font: inherit;
`;

const Queue = styled.div`
  display: grid;
  gap: 1.25rem;
`;

const Entry = styled.article`
  padding: 1.5rem;
  border-radius: ${(p) => p.theme.radius};
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
`;

const EntryHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;

  h3 { font-size: 1.6rem; }
`;

const Decisions = styled.div`
  display: flex;
  gap: 0.6rem;
`;

const Parts = styled.div`
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
`;

const Part = styled.div`
  display: grid;
  gap: 0.5rem;
  align-content: start;

  small { color: ${(p) => p.theme.colors.muted}; }
`;

export default function Admin() {
  const theme = useTheme();
  const [token, setToken] = useState('');
  const [pending, setPending] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(
    async (tokenToUse) => {
      setStatus('loading');
      setError('');
      try {
        setPending(await getPending(tokenToUse || undefined));
        setStatus('ready');
      } catch (err) {
        setError(
          err.status === 401 || err.status === 503
            ? `${err.message} Enter the admin token above and try again.`
            : err.message
        );
        setStatus('error');
      }
    },
    []
  );

  useEffect(() => {
    load('');
  }, [load]);

  const decide = async (entry, decision) => {
    setBusyId(entry.id);
    setMessage('');
    try {
      await reviewEntry(entry.id, decision, token || undefined);
      setPending((list) => list.filter((p) => p.id !== entry.id));
      setMessage(`${entry.name} was ${decision.toLowerCase()}.`);
    } catch (err) {
      setError(err.message);
      setStatus('error');
    } finally {
      setBusyId(null);
    }
  };

  const parts = [
    ['food', 'food_narrative', 'food_query'],
    ['history', 'history_narrative', 'history_query'],
    ['culture', 'culture_narrative', 'culture_query'],
  ];

  return (
    <Container>
      <Head>
        <title>Moderation · Cultural Roots Explorer</title>
      </Head>
      <Section>
        <SectionTitle as="h1" style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)' }}>
          Moderation queue
        </SectionTitle>
        <Lead>Review submitted stories. Approved entries appear on the public map straight away.</Lead>

        <TokenRow>
          <TokenInput
            type="password"
            placeholder="Admin token (if required)"
            aria-label="Admin token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoComplete="off"
          />
          <Button $variant="ghost" onClick={() => load(token)}>
            Reload queue
          </Button>
        </TokenRow>

        {message && <Notice $tone="success" style={{ marginBottom: '1.25rem' }}>{message}</Notice>}
        {status === 'error' && <Notice $tone="error">{error}</Notice>}
        {status === 'loading' && <Skeleton $height="220px" />}

        {status === 'ready' && pending.length === 0 && <Notice>Nothing waiting for review. 🎉</Notice>}

        {status === 'ready' && pending.length > 0 && (
          <Queue>
            {pending.map((entry) => (
              <Entry key={entry.id}>
                <EntryHead>
                  <h3>{entry.name}</h3>
                  <Decisions>
                    <Button $variant="success" disabled={busyId === entry.id} onClick={() => decide(entry, 'Approved')}>
                      Approve
                    </Button>
                    <Button $variant="danger" disabled={busyId === entry.id} onClick={() => decide(entry, 'Rejected')}>
                      Reject
                    </Button>
                  </Decisions>
                </EntryHead>
                <Parts>
                  {parts.map(([key, narrativeField, queryField]) => (
                    <Part key={key}>
                      <div>
                        <Badge $color={theme.categories[key].color}>{theme.categories[key].label}</Badge>
                      </div>
                      <p>{entry[narrativeField]}</p>
                      <small>{entry[queryField]}</small>
                    </Part>
                  ))}
                </Parts>
              </Entry>
            ))}
          </Queue>
        )}
      </Section>
    </Container>
  );
}
