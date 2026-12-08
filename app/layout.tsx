import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title:
    'InteractUp — Student Leadership, Public Speaking & University Immersion',
  description:
    "India's 100% free student leadership, public speaking, mental wellness, and startup community—plus experiential University Immersion programs in New Delhi.",
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    title:
      'InteractUp — Student Leadership, Public Speaking & University Immersion',
    description:
      "India's 100% free student leadership, public speaking, mental wellness, and startup community—plus experiential University Immersion programs in New Delhi.",
    type: 'website',
    siteName: 'InteractUp',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title:
      'InteractUp — Student Leadership, Public Speaking & University Immersion',
    description:
      "India's 100% free student leadership, public speaking, mental wellness, and startup community—plus experiential University Immersion programs in New Delhi.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${plusJakartaSans.variable} ${syne.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-[100dvh] bg-[#FAFAFC] text-[#0F172A] dark:bg-[#07070A] dark:text-[#F4F4F8] selection:bg-[#7C3AED]/30 selection:text-white antialiased"
        suppressHydrationWarning
      >
        <ThemeProvider>{children}</ThemeProvider>

        {/* Ultra-subtle fixed editorial fractal grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 opacity-[0.03]"
        >
          <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
            <filter id="interactup-editorial-grain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.82"
                numOctaves="3"
                stitchTiles="stitch"
              />
            </filter>
            <rect
              width="100%"
              height="100%"
              filter="url(#interactup-editorial-grain)"
            />
          </svg>
        </div>
      </body>
    </html>
  );
}
