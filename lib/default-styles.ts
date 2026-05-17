import { DEFAULT_FONT_VALUE } from "@/lib/fonts";

export type TextStyleSettings = {
  fontFamily: string;
  fontSize: number;
  color: string;
  strokeEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
  offsetX: number;
  offsetY: number;
};

export const DEFAULT_TITLE_STYLE: TextStyleSettings = {
  fontFamily: DEFAULT_FONT_VALUE,
  fontSize: 46,
  color: "#ffffff",
  strokeEnabled: false,
  strokeColor: "#000000",
  strokeWidth: 2,
  offsetX: 0,
  offsetY: 0
};

export const DEFAULT_SIGNATURE_STYLE: TextStyleSettings = {
  fontFamily: DEFAULT_FONT_VALUE,
  fontSize: 28,
  color: "#ffffff",
  strokeEnabled: false,
  strokeColor: "#000000",
  strokeWidth: 2,
  offsetX: 0,
  offsetY: 0
};
