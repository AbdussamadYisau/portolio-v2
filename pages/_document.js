import { Html, Head, Main, NextScript } from 'next/document';
import { themeScript } from '../lib/theme.mjs';

export default function Document() {
  // data-theme="light" is the no-JavaScript default; the inline script replaces it before first paint.
  return (
    <Html data-theme="light">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
