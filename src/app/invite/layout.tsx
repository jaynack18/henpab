import type React from "react";
import {
  Noto_Serif_Thai,
  Pinyon_Script,
  Quattrocento,
  Roboto_Mono,
  Sarabun,
} from "next/font/google";

const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-invite-script",
  display: "swap",
});

const quattrocento = Quattrocento({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-invite-serif",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-invite-mono",
  display: "swap",
});

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-invite-thai",
  display: "swap",
});

const notoSerifThai = Noto_Serif_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-invite-thai-serif",
  display: "swap",
});

export default function InviteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`invite-typography-scope ${pinyonScript.variable} ${quattrocento.variable} ${robotoMono.variable} ${sarabun.variable} ${notoSerifThai.variable}`}
    >
      {children}
    </div>
  );
}
