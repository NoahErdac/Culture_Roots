import styled from 'styled-components';
import { Badge } from './ui';

const Card = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.6rem;
  border-radius: ${(p) => p.theme.radius};
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  box-shadow: ${(p) => p.theme.shadow};
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    inset: 0 0 auto 0;
    height: 4px;
    background: ${(p) => p.$color};
  }
`;

const Narrative = styled.p`
  font-size: 1.05rem;
  line-height: 1.7;
`;

const Place = styled.p`
  margin-top: auto;
  color: ${(p) => p.theme.colors.muted};
  font-size: 0.92rem;
`;

const MapLink = styled.a`
  color: ${(p) => p.$color};
  font-weight: 600;
  text-decoration: none;

  &:hover { text-decoration: underline; }
`;

// One narrative (food, history or culture) with its place and a Google Maps link
export default function StoryCard({ category, narrative, place, mapUrl }) {
  const { label, color } = category;
  return (
    <Card $color={color}>
      <div>
        <Badge $color={color}>{label}</Badge>
      </div>
      <Narrative>{narrative}</Narrative>
      <Place>
        {place}
        {mapUrl && (
          <>
            {' · '}
            <MapLink href={mapUrl} target="_blank" rel="noopener noreferrer" $color={color}>
              Open in Google Maps
            </MapLink>
          </>
        )}
      </Place>
    </Card>
  );
}
