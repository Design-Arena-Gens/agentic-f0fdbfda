import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'YouTube Shorts Automation Agent',
  description: 'Automated YouTube Shorts uploads with AI-generated metadata',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
