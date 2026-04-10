'use client';
import createCache from '@emotion/cache';
import { useServerInsertedHTML } from 'next/navigation';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { createTheme } from '@mui/material';
import { useState } from 'react';

// This is the official MUI setup for Next.js App Router
// It prevents the hydration error by ensuring styles are synced
// between the server and client.

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const [{ options, cache }] = useState(() => {
    const options = {
      key: 'mui',
    };
    const cache = createCache(options);
    cache.compat = true;
    return { options, cache };
  });

  useServerInsertedHTML(() => {
    // **THE FIX IS HERE:** We now directly use the `cache` object from the `useState` hook.
    // The previous code was incorrectly trying to find `cache` inside `options`.
    const ids = Object.keys(cache.inserted);

    if (ids.length === 0) {
      return null;
    }
    let styles = '';
    for (const id of ids) {
      styles += cache.inserted[id];
    }
    return (
      <style
        key={cache.key}
        data-emotion={`${cache.key} ${ids.join(' ')}`}
        dangerouslySetInnerHTML={{
          __html: styles,
        }}
      />
    );
  });

  const theme = createTheme({});

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </CacheProvider>
  );
}