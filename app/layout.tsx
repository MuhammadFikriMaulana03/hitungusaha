import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Kalkulator HPP Usaha',
  description: 'Hitung Harga Pokok Penjualan untuk usahamu',
};

// Perhatikan kurung kurawal { children } di bawah ini, ini yang bikin error tadi!
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
