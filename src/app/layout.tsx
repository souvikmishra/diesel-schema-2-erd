import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ModeToggle } from '@/components/mode-toggle';
import { ThemeProvider } from 'next-themes';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Diesel Schema to ERD',
  description: 'Convert Diesel schema.rs to Entity Relationship Diagram',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          themes={['light', 'dark', 'monokai', 'catppuccin', 'claude']}
        >
          <div className="min-h-screen bg-background">
            <header className="border-b">
              <div className="container max-w-3xl w-full mx-auto flex h-16 items-center justify-between py-4">
                <h1 className="text-2xl font-bold">Diesel Schema to ERD</h1>
                <ModeToggle />
              </div>
            </header>
            <main className="container mx-auto py-8">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
