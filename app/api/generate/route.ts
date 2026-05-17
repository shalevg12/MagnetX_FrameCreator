import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {
  DEFAULT_SIGNATURE_STYLE,
  DEFAULT_TITLE_STYLE,
  type TextStyleSettings
} from "@/lib/default-styles";
import { FRAME_CONFIG, type Orientation } from "@/lib/frame-config";
import { getFontByValue, HEBREW_FONTS } from "@/lib/fonts";

export const runtime = "nodejs";

type GeneratePayload = {
  orientation?: string;
  title?: string;
  signature?: string;
  titleStyle?: Partial<TextStyleSettings>;
  signatureStyle?: Partial<TextStyleSettings>;
};

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const isOrientation = (value: string): value is Orientation =>
  value === "landscape" || value === "portrait";

const FONT_SIZE_MIN = 8;
const FONT_SIZE_MAX = 140;
const STROKE_MIN = 0;
const STROKE_MAX = 20;
const OFFSET_MIN = -300;
const OFFSET_MAX = 300;

const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const ALLOWED_FONT_VALUES = new Set<string>(HEBREW_FONTS.map((font) => font.value));
const EMBEDDED_FONT_CACHE = new Map<string, string>();

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const toNumber = (value: unknown, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeColor = (value: unknown, fallback: string): string =>
  typeof value === "string" && HEX_COLOR_REGEX.test(value.trim())
    ? value.trim()
    : fallback;

const normalizeFontFamily = (value: unknown, fallback: string): string =>
  typeof value === "string" && ALLOWED_FONT_VALUES.has(value) ? value : fallback;

const toServerFontFamily = (selectedValue: string): string =>
  getFontByValue(selectedValue)?.serverFontFamily ?? "Arial, sans-serif";

const escapeCssValue = (value: string): string => value.replace(/'/g, "\\'");

const getEmbeddedFontFaceRule = async (
  selectedValue: string,
  aliasName: string
): Promise<string> => {
  const font = getFontByValue(selectedValue);
  if (!font?.localWoff2Path) {
    return "";
  }

  const cacheKey = `${selectedValue}:${aliasName}`;
  if (EMBEDDED_FONT_CACHE.has(cacheKey)) {
    return EMBEDDED_FONT_CACHE.get(cacheKey) ?? "";
  }

  try {
    const fontPath = path.join(process.cwd(), font.localWoff2Path);
    const fontBuffer = await readFile(fontPath);
    const base64 = fontBuffer.toString("base64");
    const rule = `@font-face { font-family: '${aliasName}'; src: url(data:font/woff2;base64,${base64}) format('woff2'); font-style: normal; font-weight: 100 900; font-display: swap; }`;
    EMBEDDED_FONT_CACHE.set(cacheKey, rule);
    return rule;
  } catch {
    return "";
  }
};

const normalizeStyle = (
  input: Partial<TextStyleSettings> | undefined,
  fallback: TextStyleSettings
): TextStyleSettings => {
  const next = input ?? {};

  return {
    fontFamily: normalizeFontFamily(next.fontFamily, fallback.fontFamily),
    fontSize: clamp(toNumber(next.fontSize, fallback.fontSize), FONT_SIZE_MIN, FONT_SIZE_MAX),
    color: normalizeColor(next.color, fallback.color),
    strokeEnabled:
      typeof next.strokeEnabled === "boolean"
        ? next.strokeEnabled
        : fallback.strokeEnabled,
    strokeColor: normalizeColor(next.strokeColor, fallback.strokeColor),
    strokeWidth: clamp(toNumber(next.strokeWidth, fallback.strokeWidth), STROKE_MIN, STROKE_MAX),
    offsetX: clamp(toNumber(next.offsetX, fallback.offsetX), OFFSET_MIN, OFFSET_MAX),
    offsetY: clamp(toNumber(next.offsetY, fallback.offsetY), OFFSET_MIN, OFFSET_MAX)
  };
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GeneratePayload;
    const orientation = body.orientation ?? "";

    if (!isOrientation(orientation)) {
      return Response.json(
        { error: "Invalid orientation. Must be landscape or portrait." },
        { status: 400 }
      );
    }

    const config = FRAME_CONFIG[orientation];
    const safeTitle = escapeXml(body.title ?? "");
    const safeSignature = escapeXml(body.signature ?? "");
    const titleStyle = normalizeStyle(body.titleStyle, DEFAULT_TITLE_STYLE);
    const signatureStyle = normalizeStyle(body.signatureStyle, DEFAULT_SIGNATURE_STYLE);

    const titleX = config.title.x + titleStyle.offsetX;
    const titleY = config.title.y + titleStyle.offsetY;
    const signatureX = config.signature.x + signatureStyle.offsetX;
    const signatureY = config.signature.y + signatureStyle.offsetY;
    const titleServerFont = toServerFontFamily(titleStyle.fontFamily);
    const signatureServerFont = toServerFontFamily(signatureStyle.fontFamily);
    const titleAlias = "__title_embedded_font";
    const signatureAlias = "__signature_embedded_font";
    const titleEmbeddedFace = await getEmbeddedFontFaceRule(titleStyle.fontFamily, titleAlias);
    const signatureEmbeddedFace = await getEmbeddedFontFaceRule(
      signatureStyle.fontFamily,
      signatureAlias
    );
    const titleFontStack = titleEmbeddedFace
      ? `'${titleAlias}', ${titleServerFont}`
      : titleServerFont;
    const signatureFontStack = signatureEmbeddedFace
      ? `'${signatureAlias}', ${signatureServerFont}`
      : signatureServerFont;

    // Preview fonts are loaded by next/font/google, while exported PNG uses embedded local woff2.
    // If loading a local font file fails, export falls back to a standard server font family.

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${config.width}" height="${config.height}" viewBox="0 0 ${config.width} ${config.height}">
        <style>
          ${titleEmbeddedFace}
          ${signatureEmbeddedFace}
        </style>
        <rect width="100%" height="100%" fill="transparent" />
        <text
          x="${titleX}"
          y="${titleY}"
          fill="${titleStyle.color}"
          font-size="${titleStyle.fontSize}"
          font-family="${escapeCssValue(titleFontStack)}"
          font-weight="${config.title.fontWeight}"
          text-anchor="middle"
          direction="rtl"
          unicode-bidi="plaintext"
          dominant-baseline="middle"
          stroke="${titleStyle.strokeEnabled ? titleStyle.strokeColor : "none"}"
          stroke-width="${titleStyle.strokeEnabled ? titleStyle.strokeWidth : 0}"
          paint-order="stroke fill"
        >
          ${safeTitle}
        </text>
        <g transform="rotate(${config.signature.rotation} ${signatureX} ${signatureY})">
          <text
            x="${signatureX}"
            y="${signatureY}"
            fill="${signatureStyle.color}"
            font-size="${signatureStyle.fontSize}"
            font-family="${escapeCssValue(signatureFontStack)}"
            font-weight="${config.signature.fontWeight}"
            text-anchor="middle"
            dominant-baseline="middle"
            stroke="${signatureStyle.strokeEnabled ? signatureStyle.strokeColor : "none"}"
            stroke-width="${signatureStyle.strokeEnabled ? signatureStyle.strokeWidth : 0}"
            paint-order="stroke fill"
          >
            ${safeSignature}
          </text>
        </g>
      </svg>
    `;

    const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();

    return new Response(new Uint8Array(pngBuffer), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="magnet-text-${orientation}.png"`
      }
    });
  } catch {
    return Response.json({ error: "Failed to generate PNG" }, { status: 500 });
  }
}
