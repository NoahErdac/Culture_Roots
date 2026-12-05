import styled, { css, keyframes } from 'styled-components';
import Link from 'next/link';

export const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: none; }
`;

const shimmer = keyframes`
  0%   { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

export const Container = styled.div`
  width: 100%;
  max-width: ${(p) => p.theme.maxWidth};
  margin: 0 auto;
  padding: 0 1.25rem;
`;

export const Section = styled.section`
  padding: 2.5rem 0;
  animation: ${fadeUp} 0.6s ease both;
`;

export const SectionTitle = styled.h2`
  font-size: clamp(1.5rem, 3vw, 2rem);
  margin-bottom: 0.4rem;
`;

export const Lead = styled.p`
  color: ${(p) => p.theme.colors.muted};
  max-width: 62ch;
`;

const buttonStyles = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.4rem;
  border-radius: 999px;
  border: 1px solid transparent;
  font: inherit;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;

  ${(p) => {
    switch (p.$variant) {
      case 'ghost':
        return css`
          background: transparent;
          color: ${p.theme.colors.text};
          border-color: ${p.theme.colors.border};
          &:hover { border-color: ${p.theme.colors.accent}; }
        `;
      case 'success':
        return css`
          background: ${p.theme.colors.success};
          color: #0f1a13;
          &:hover { transform: translateY(-1px); }
        `;
      case 'danger':
        return css`
          background: transparent;
          color: ${p.theme.colors.danger};
          border-color: ${p.theme.colors.danger};
          &:hover { background: rgba(224, 98, 90, 0.12); }
        `;
      default:
        return css`
          background: ${p.theme.colors.accent};
          color: #1b0f08;
          &:hover { transform: translateY(-1px); }
        `;
    }
  }}

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    transform: none;
  }
`;

export const Button = styled.button`${buttonStyles}`;
export const ButtonLink = styled(Link)`${buttonStyles}`;

export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${(p) => p.$color};
  background: color-mix(in srgb, ${(p) => p.$color} 14%, transparent);

  &::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${(p) => p.$color};
  }
`;

export const Notice = styled.div`
  padding: 0.9rem 1.1rem;
  border-radius: 12px;
  border: 1px solid ${(p) => (p.$tone === 'success' ? p.theme.colors.success : p.$tone === 'error' ? p.theme.colors.danger : p.theme.colors.border)};
  background: ${(p) => (p.$tone === 'success' ? 'rgba(108, 192, 139, 0.1)' : p.$tone === 'error' ? 'rgba(224, 98, 90, 0.1)' : p.theme.colors.surface)};
`;

export const Skeleton = styled.div`
  height: ${(p) => p.$height || '120px'};
  border-radius: ${(p) => p.theme.radius};
  background: linear-gradient(90deg, ${(p) => p.theme.colors.surface} 25%, ${(p) => p.theme.colors.surfaceHover} 37%, ${(p) => p.theme.colors.surface} 63%);
  background-size: 800px 100%;
  animation: ${shimmer} 1.4s linear infinite;
`;
