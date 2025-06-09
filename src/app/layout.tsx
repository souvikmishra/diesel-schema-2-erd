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
          <div className="min-h-screen bg-background flex flex-col">
            <header className="border-b">
              <div className="container w-full mx-auto flex h-16 items-center justify-between py-4">
                <h1 className="text-2xl font-bold">Diesel Schema to ERD</h1>
                <ModeToggle />
              </div>
            </header>
            <main className="container mx-auto py-8 flex-1">{children}</main>
            <footer className="w-full border-t py-4 text-center text-muted-foreground text-sm">
              made with{' '}
              <span role="img" aria-label="heart" className="mx-1">
                ❤️
              </span>
              by
              <a
                href="https://twitter.com/0xkivous"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-primary ml-1"
              >
                kivous
              </a>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
