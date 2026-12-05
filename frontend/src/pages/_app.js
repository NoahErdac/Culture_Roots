import Head from 'next/head';
import { ThemeProvider } from 'styled-components';
import AppShell from '../App';
import GlobalStyle from '../styles/GlobalStyle';
import theme from '../styles/theme';

export default function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Head>
        <title>Cultural Roots Explorer</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="Explore authentic stories about food, history and culture, and see where they come from on the map."
        />
      </Head>
      <AppShell>
        <Component {...pageProps} />
      </AppShell>
    </ThemeProvider>
  );
}
