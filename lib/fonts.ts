export type HebrewFontOption = {
  label: string;
  value: string;
  previewFontFamily: string;
  serverFontFamily: string;
  localWoff2Path: string;
};

export const HEBREW_FONTS = [
  {
    label: "Noto Sans Hebrew",
    value: "noto-sans-hebrew",
    previewFontFamily: "var(--font-noto-sans-hebrew), Arial, sans-serif",
    serverFontFamily: "'Noto Sans Hebrew', Arial, sans-serif",
    localWoff2Path: "public/fonts/noto-sans-hebrew-hebrew.woff2"
  },
  {
    label: "Rubik",
    value: "rubik",
    previewFontFamily: "var(--font-rubik), Arial, sans-serif",
    serverFontFamily: "'Rubik', Arial, sans-serif",
    localWoff2Path: "public/fonts/rubik-hebrew.woff2"
  },
  {
    label: "Heebo",
    value: "heebo",
    previewFontFamily: "var(--font-heebo), Arial, sans-serif",
    serverFontFamily: "'Heebo', Arial, sans-serif",
    localWoff2Path: "public/fonts/heebo-hebrew.woff2"
  },
  {
    label: "Assistant",
    value: "assistant",
    previewFontFamily: "var(--font-assistant), Arial, sans-serif",
    serverFontFamily: "'Assistant', Arial, sans-serif",
    localWoff2Path: "public/fonts/assistant-hebrew.woff2"
  },
  {
    label: "Varela Round",
    value: "varela-round",
    previewFontFamily: "var(--font-varela-round), Arial, sans-serif",
    serverFontFamily: "'Varela Round', Arial, sans-serif",
    localWoff2Path: "public/fonts/varela-round-hebrew.woff2"
  },
  {
    label: "Suez One",
    value: "suez-one",
    previewFontFamily: "var(--font-suez-one), Arial, sans-serif",
    serverFontFamily: "'Suez One', Arial, sans-serif",
    localWoff2Path: "public/fonts/suez-one-hebrew.woff2"
  },
  // Self-hosted for browser preview and PNG export.
  {
    label: "Gveret Levin",
    value: "gveret-levin",
    previewFontFamily: "'Gveret Levin', Arial, sans-serif",
    serverFontFamily: "'Gveret Levin', Arial, sans-serif",
    localWoff2Path: "public/fonts/gveret-levin-hebrew.woff2"
  }
] as const satisfies readonly HebrewFontOption[];

export const DEFAULT_FONT_VALUE = "rubik";

const FONT_BY_VALUE = new Map<string, HebrewFontOption>(
  HEBREW_FONTS.map((font) => [font.value, font])
);

export const getFontByValue = (value: string): HebrewFontOption | undefined =>
  FONT_BY_VALUE.get(value);
