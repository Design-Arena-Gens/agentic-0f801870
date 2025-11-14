import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export const metadata: Metadata = {
  title: 'Glass Watermelon ASMR Dreamscape',
  description: 'Soft-spoken ASMR experience of a woman slicing a crystalline watermelon in a sleepy dream-state.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-midnight text-mist antialiased">
        {children}
      </body>
    </html>
  );
}
