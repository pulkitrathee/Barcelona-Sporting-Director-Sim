import '../css/home.css';

export const metadata = {
  title: 'The Blaugrana Simulator — FC Barcelona',
  description: "Take charge of FC Barcelona's transfer window and build your team for the 2026–27 season.",
  icons: { icon: '/crest.svg' },
};

export const viewport = { themeColor: '#f8f7f4' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
