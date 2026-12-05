import { useState } from 'react';
import Head from 'next/head';
import styled, { useTheme } from 'styled-components';
import { submitEntry } from '../lib/api';
import { Badge, Button, ButtonLink, Container, Lead, Notice, Section, SectionTitle } from '../components/ui';

const NAME_MAX = 100;
const NARRATIVE_MAX = 1500;
const QUERY_MAX = 255;

const Form = styled.form`
  display: grid;
  gap: 1.5rem;
  margin-top: 2rem;
  max-width: 760px;
`;

const Fieldset = styled.fieldset`
  display: grid;
  gap: 0.9rem;
  margin: 0;
  padding: 1.5rem;
  border-radius: ${(p) => p.theme.radius};
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface};
  border-top: 4px solid ${(p) => p.$color || p.theme.colors.border};
`;

const Label = styled.label`
  display: grid;
  gap: 0.4rem;
  font-weight: 600;
  font-size: 0.95rem;
`;

const inputStyles = `
  width: 100%;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  font: inherit;
  font-weight: 400;
`;

const Input = styled.input`
  ${inputStyles}
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.bg};
  color: ${(p) => p.theme.colors.text};
`;

const Textarea = styled.textarea`
  ${inputStyles}
  min-height: 130px;
  resize: vertical;
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.bg};
  color: ${(p) => p.theme.colors.text};
`;

const Counter = styled.span`
  justify-self: end;
  font-size: 0.8rem;
  font-weight: 400;
  color: ${(p) => (p.$over ? p.theme.colors.danger : p.theme.colors.muted)};
`;

const Hint = styled.span`
  font-weight: 400;
  font-size: 0.85rem;
  color: ${(p) => p.theme.colors.muted};
`;

const emptyForm = {
  name: '',
  food_narrative: '',
  food_query: '',
  history_narrative: '',
  history_query: '',
  culture_narrative: '',
  culture_query: '',
};

const sections = [
  {
    key: 'food',
    hint: 'A dish, a way of eating, a place you go for it.',
    placeholder: 'Eating injera from one big plate is how we show community…',
    queryHint: 'e.g. Gursha Ethiopian Restaurant, Grand Rapids, MI',
  },
  {
    key: 'history',
    hint: 'A historic place or event that matters to your community.',
    placeholder: 'The rock-hewn churches of Lalibela are…',
    queryHint: 'e.g. Lalibela, Ethiopia',
  },
  {
    key: 'culture',
    hint: 'Customs, etiquette, values, religion, everyday life.',
    placeholder: 'The coffee ceremony is never rushed…',
    queryHint: 'e.g. Ethiopian Orthodox Tewahedo Church',
  },
];

export default function Contribute() {
  const theme = useTheme();
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState('idle'); // idle | submitting | success
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    if (Object.values(form).some((value) => !value.trim())) {
      return 'Please fill in every field.';
    }
    if (form.name.length > NAME_MAX) return `Country name must be ${NAME_MAX} characters or fewer.`;
    for (const { key } of sections) {
      if (form[`${key}_narrative`].length > NARRATIVE_MAX) {
        return `The ${key} story must be ${NARRATIVE_MAX} characters or fewer.`;
      }
      if (form[`${key}_query`].length > QUERY_MAX) {
        return `The ${key} place must be ${QUERY_MAX} characters or fewer.`;
      }
    }
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setStatus('submitting');
    try {
      const trimmed = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
      await submitEntry(trimmed);
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  };

  const reset = () => {
    setForm(emptyForm);
    setError('');
    setStatus('idle');
  };

  return (
    <Container>
      <Head>
        <title>Share your story · Cultural Roots Explorer</title>
      </Head>
      <Section>
        <SectionTitle as="h1" style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)' }}>
          Share your story
        </SectionTitle>
        <Lead>
          Tell us about the food, history and culture that shape where you come from. A moderator reviews every
          submission before it appears on the map.
        </Lead>

        {status === 'success' ? (
          <div style={{ marginTop: '2rem', maxWidth: '760px' }}>
            <Notice $tone="success">
              <strong>Thank you!</strong> Your story was received and is waiting for moderation.
            </Notice>
            <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
              <Button onClick={reset}>Submit another</Button>
              <ButtonLink href="/" $variant="ghost">
                Back to the map
              </ButtonLink>
            </div>
          </div>
        ) : (
          <Form onSubmit={onSubmit} noValidate>
            <Fieldset>
              <Label>
                Country or region
                <Input
                  value={form.name}
                  onChange={set('name')}
                  maxLength={NAME_MAX + 20}
                  placeholder="e.g. Ethiopia"
                  autoComplete="off"
                />
                <Counter $over={form.name.length > NAME_MAX}>
                  {form.name.length}/{NAME_MAX}
                </Counter>
              </Label>
            </Fieldset>

            {sections.map(({ key, hint, placeholder, queryHint }) => {
              const category = theme.categories[key];
              const narrative = form[`${key}_narrative`];
              return (
                <Fieldset key={key} $color={category.color}>
                  <div>
                    <Badge $color={category.color}>{category.label}</Badge>{' '}
                    <Hint>{hint}</Hint>
                  </div>
                  <Label>
                    Your story
                    <Textarea value={narrative} onChange={set(`${key}_narrative`)} placeholder={placeholder} />
                    <Counter $over={narrative.length > NARRATIVE_MAX}>
                      {narrative.length}/{NARRATIVE_MAX}
                    </Counter>
                  </Label>
                  <Label>
                    A place on the map
                    <Input
                      value={form[`${key}_query`]}
                      onChange={set(`${key}_query`)}
                      placeholder={queryHint}
                      autoComplete="off"
                    />
                  </Label>
                </Fieldset>
              );
            })}

            {error && <Notice $tone="error">{error}</Notice>}

            <div>
              <Button type="submit" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Sending…' : 'Submit for review'}
              </Button>
            </div>
          </Form>
        )}
      </Section>
    </Container>
  );
}
