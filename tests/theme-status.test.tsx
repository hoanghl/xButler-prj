import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeStatus } from '../src/renderer/ThemeStatus';

test('shows the theme the bridge returned', () => {
  const markup = renderToStaticMarkup(<ThemeStatus result={{ ok: true, value: 'dark' }} />);

  expect(markup).toContain('Saved theme:</span> dark');
});

test('shows the message of a failed call', () => {
  const result = { ok: false, error: { code: 'IO_ERROR', message: 'No settings.' } } as const;

  expect(renderToStaticMarkup(<ThemeStatus result={result} />)).toContain('No settings.');
});

test('shows that it is loading before the bridge answers', () => {
  expect(renderToStaticMarkup(<ThemeStatus result={null} />)).toContain('Reading your settings');
});
