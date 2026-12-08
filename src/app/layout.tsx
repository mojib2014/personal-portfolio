import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap'
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap'
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' }
  ]
};

const THEME_INIT_SCRIPT = `(function(){try{var t=window.localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.remove('dark');}else{document.documentElement.classList.add('dark');}}catch(e){}})();`;

const REVEAL_INIT_SCRIPT = `(function(){try{var d=document.documentElement;d.classList.add('reveal-ready');window.setTimeout(function(){if(d.getAttribute('data-reveal-active')!=='true'){d.classList.remove('reveal-ready');}},3000);}catch(e){}})();`;

const SITE_URL = 'https://mojib-mohammad.vercel.app';
const SITE_TITLE = 'Mojib Mohammad | Full-Stack Software Engineer & Technical Educator';
const SITE_DESCRIPTION =
  '4+ years building Java/Spring Boot microservices and Angular applications for StudentAid.gov, shipping React & Node client systems, and teaching JavaScript, React, and Data Structures.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  authors: [{ name: 'Mojib Mohammad', url: SITE_URL }],
  creator: 'Mojib Mohammad',
  icons: {
    icon: [
      { url: '/favicons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicons/favicon-16x16.png', sizes: '16x16', type: 'image/png' }
    ],
    shortcut: '/favicon.ico',
    apple: '/favicons/apple-touch-icon.png'
  },
  manifest: '/favicons/site.webmanifest',
  openGraph: {
    type: 'website',
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: 'Mojib Mohammad',
    images: [
      {
        url: '/twitter-card.png',
        alt: 'Mojib Mohammad — Full-Stack Software Engineer'
      }
    ]
  },
  twitter: {
    card: 'summary',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/twitter-card.png']
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: REVEAL_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
