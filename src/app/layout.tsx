import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/components/providers/LocaleProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { getStudioSettings } from "@/lib/supabase-admin";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStudioSettings();
  return {
    title: `${settings.studio_name_th} — ${settings.studio_name_en}`,
    description: settings.tagline_th || settings.tagline_en,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getStudioSettings();

  return (
    <html
      lang={settings.default_locale}
      data-theme={settings.default_theme}
      className={`${cormorant.variable} ${notoSansThai.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("henpab_theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--accent)] selection:text-white">
        <LocaleProvider defaultLocale={settings.default_locale}>
          <ThemeProvider defaultTheme={settings.default_theme}>
            {children}
          </ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
