import type { Metadata } from "next";
import {
  Assistant,
  Heebo,
  Noto_Sans_Hebrew,
  Rubik,
  Suez_One,
  Varela_Round
} from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "יוצר שכבת טקסט למגנטים עבור Magnet-X",
  description: "יצירת שכבת טקסט שקופה להדפסה על מגנטים"
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

const assistant = Assistant({
  subsets: ["hebrew", "latin"],
  variable: "--font-assistant",
  display: "swap"
});

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
  display: "swap"
});

const notoSansHebrew = Noto_Sans_Hebrew({
  subsets: ["hebrew", "latin"],
  variable: "--font-noto-sans-hebrew",
  display: "swap"
});

const rubik = Rubik({
  subsets: ["hebrew", "latin"],
  variable: "--font-rubik",
  display: "swap"
});

const varelaRound = Varela_Round({
  subsets: ["hebrew", "latin"],
  weight: ["400"],
  variable: "--font-varela-round",
  display: "swap"
});

const suezOne = Suez_One({
  subsets: ["hebrew", "latin"],
  weight: ["400"],
  variable: "--font-suez-one",
  display: "swap"
});

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="he" dir="rtl">
      <body
        className={`${assistant.variable} ${heebo.variable} ${notoSansHebrew.variable} ${rubik.variable} ${varelaRound.variable} ${suezOne.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
