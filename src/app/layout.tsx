import type { Metadata } from 'next';
import Nav from '@/components/Nav';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cameron Hall — Portfolio',
  description: 'Interactive analysis of Home Depot app reviews across the customer journey',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main>{children}</main>
        <footer
          style={{
            textAlign: 'center',
            padding: '32px 24px',
            fontSize: '12px',
            color: 'var(--color-text-label)',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          Cameron Hall · 2026 ·{' '}
          <a
            href="/methodology"
            style={{ color: 'var(--color-text-label)', textDecoration: 'underline' }}
          >
            Methodology
          </a>
        </footer>
      </body>
    </html>
  );
}
