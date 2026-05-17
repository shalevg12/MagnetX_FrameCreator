"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type Dispatch,
  type SetStateAction
} from "react";
import {
  DEFAULT_SIGNATURE_STYLE,
  DEFAULT_TITLE_STYLE,
  type TextStyleSettings
} from "@/lib/default-styles";
import { FRAME_CONFIG, type Orientation } from "@/lib/frame-config";
import { getFontByValue, HEBREW_FONTS } from "@/lib/fonts";

const FONT_SIZE_MIN = 8;
const FONT_SIZE_MAX = 140;
const STROKE_MIN = 0;
const STROKE_MAX = 20;
const OFFSET_MIN = -300;
const OFFSET_MAX = 300;
const MOVEMENT_STEPS = [1, 5, 10] as const;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const asPreviewPercent = (value: number, size: number) => (value / size) * 100;

const resolvePreviewFontFamily = (fontValue: string): string =>
  getFontByValue(fontValue)?.previewFontFamily ?? "Arial, sans-serif";

function TextStyleCard({
  title,
  styleState,
  onChange,
  onMove,
  onResetPosition,
  movementStep
}: {
  title: string;
  styleState: TextStyleSettings;
  onChange: (updater: (prev: TextStyleSettings) => TextStyleSettings) => void;
  onMove: (deltaX: number, deltaY: number) => void;
  onResetPosition: () => void;
  movementStep: number;
}) {
  const updateField = <K extends keyof TextStyleSettings>(
    key: K,
    value: TextStyleSettings[K]
  ) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <details open className="rounded-xl border border-zinc-700 bg-zinc-900 p-4 md:p-5">
      <summary className="cursor-pointer text-lg font-semibold">{title}</summary>

      <div className="mt-4 space-y-4">
        <div className="space-y-2">
          <label className="block text-sm text-zinc-300">פונט</label>
          <select
            value={styleState.fontFamily}
            onChange={(event) => updateField("fontFamily", event.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-zinc-400"
          >
            {HEBREW_FONTS.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm text-zinc-300">גודל טקסט</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateField(
                  "fontSize",
                  clamp(styleState.fontSize - 1, FONT_SIZE_MIN, FONT_SIZE_MAX)
                )
              }
              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2"
            >
              -
            </button>
            <input
              type="number"
              min={FONT_SIZE_MIN}
              max={FONT_SIZE_MAX}
              value={styleState.fontSize}
              onChange={(event) =>
                updateField(
                  "fontSize",
                  clamp(Number(event.target.value) || 0, FONT_SIZE_MIN, FONT_SIZE_MAX)
                )
              }
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-zinc-400"
            />
            <button
              type="button"
              onClick={() =>
                updateField(
                  "fontSize",
                  clamp(styleState.fontSize + 1, FONT_SIZE_MIN, FONT_SIZE_MAX)
                )
              }
              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2"
            >
              +
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm text-zinc-300">צבע טקסט</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={styleState.color}
              onChange={(event) => updateField("color", event.target.value)}
              className="h-10 w-12 cursor-pointer rounded border border-zinc-700 bg-zinc-950 p-1"
            />
            <input
              type="text"
              value={styleState.color}
              onChange={(event) => updateField("color", event.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-zinc-400"
            />
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-zinc-700 p-3">
          <label className="flex items-center gap-2 text-sm text-zinc-200">
            <input
              type="checkbox"
              checked={styleState.strokeEnabled}
              onChange={(event) => updateField("strokeEnabled", event.target.checked)}
            />
            הפעל קו מתאר
          </label>

          <div className="space-y-2">
            <label className="block text-sm text-zinc-300">צבע קו מתאר</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={styleState.strokeColor}
                onChange={(event) => updateField("strokeColor", event.target.value)}
                className="h-10 w-12 cursor-pointer rounded border border-zinc-700 bg-zinc-950 p-1"
              />
              <input
                type="text"
                value={styleState.strokeColor}
                onChange={(event) => updateField("strokeColor", event.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-zinc-400"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm text-zinc-300">עובי קו מתאר</label>
            <input
              type="number"
              min={STROKE_MIN}
              max={STROKE_MAX}
              value={styleState.strokeWidth}
              onChange={(event) =>
                updateField(
                  "strokeWidth",
                  clamp(Number(event.target.value) || 0, STROKE_MIN, STROKE_MAX)
                )
              }
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-zinc-400"
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-zinc-300">הזזת טקסט</p>
          <div className="grid grid-cols-3 gap-2">
            <div />
            <button
              type="button"
              onClick={() => onMove(0, -movementStep)}
              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            >
              למעלה
            </button>
            <div />

            <button
              type="button"
              onClick={() => onMove(-movementStep, 0)}
              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            >
              שמאלה
            </button>
            <button
              type="button"
              onClick={onResetPosition}
              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            >
              איפוס מיקום
            </button>
            <button
              type="button"
              onClick={() => onMove(movementStep, 0)}
              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            >
              ימינה
            </button>

            <div />
            <button
              type="button"
              onClick={() => onMove(0, movementStep)}
              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            >
              למטה
            </button>
            <div />
          </div>
        </div>
      </div>
    </details>
  );
}

export default function HomePage() {
  const [orientation, setOrientation] = useState<Orientation>("landscape");
  const [title, setTitle] = useState("");
  const [signature, setSignature] = useState("");
  const [titleStyle, setTitleStyle] = useState<TextStyleSettings>(DEFAULT_TITLE_STYLE);
  const [signatureStyle, setSignatureStyle] =
    useState<TextStyleSettings>(DEFAULT_SIGNATURE_STYLE);
  const [movementStep, setMovementStep] = useState<number>(5);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewFrameRef = useRef<HTMLDivElement | null>(null);
  const [previewWidth, setPreviewWidth] = useState(0);

  const config = useMemo(() => FRAME_CONFIG[orientation], [orientation]);

  useEffect(() => {
    const target = previewFrameRef.current;
    if (!target) {
      return;
    }

    const updateWidth = () => {
      setPreviewWidth(target.clientWidth);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [orientation]);

  useEffect(() => {
    return () => {
      if (previewImageUrl) {
        URL.revokeObjectURL(previewImageUrl);
      }
    };
  }, [previewImageUrl]);

  const titleFinalX = config.title.x + titleStyle.offsetX;
  const titleFinalY = config.title.y + titleStyle.offsetY;
  const signatureFinalX = config.signature.x + signatureStyle.offsetX;
  const signatureFinalY = config.signature.y + signatureStyle.offsetY;

  const titleXPercent = asPreviewPercent(titleFinalX, config.width);
  const titleYPercent = asPreviewPercent(titleFinalY, config.height);
  const signatureXPercent = asPreviewPercent(signatureFinalX, config.width);
  const signatureYPercent = asPreviewPercent(signatureFinalY, config.height);
  const titlePreviewFontFamily = resolvePreviewFontFamily(titleStyle.fontFamily);
  const signaturePreviewFontFamily = resolvePreviewFontFamily(signatureStyle.fontFamily);

  const moveText = (
    setter: Dispatch<SetStateAction<TextStyleSettings>>,
    deltaX: number,
    deltaY: number
  ) => {
    setter((prev) => ({
      ...prev,
      offsetX: clamp(prev.offsetX + deltaX, OFFSET_MIN, OFFSET_MAX),
      offsetY: clamp(prev.offsetY + deltaY, OFFSET_MIN, OFFSET_MAX)
    }));
  };

  const resetPosition = (setter: Dispatch<SetStateAction<TextStyleSettings>>) => {
    setter((prev) => ({ ...prev, offsetX: 0, offsetY: 0 }));
  };

  const handlePreviewUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const isAllowedType = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
    if (!isAllowedType) {
      setError("ניתן להעלות רק JPG, PNG או WEBP לתצוגה מקדימה");
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setError(null);
    setPreviewImageUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
      return nextUrl;
    });
  };

  const removePreviewImage = () => {
    setPreviewImageUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
      return null;
    });
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orientation,
          title,
          signature,
          titleStyle,
          signatureStyle
        })
      });

      if (!response.ok) {
        throw new Error("הורדת הקובץ נכשלה");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `magnet-text-${orientation}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(
        downloadError instanceof Error ? downloadError.message : "אירעה שגיאה"
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 py-8 md:px-8">
      <div className="space-y-8">
        <header className="space-y-3 text-right">
          <h1 className="text-3xl font-bold md:text-4xl">יוצר שכבת טקסט למגנטים עבור Magnet-X</h1>
          <p className="text-sm text-zinc-300 md:text-base">
            כלי פשוט ליצירת שכבת טקסט שקופה שתונח מעל תמונת האירוע והפריים המעוצב.
          </p>
          <p className="text-sm text-zinc-400">
            הקובץ שיורד הוא PNG שקוף עם הטקסט בלבד. אפשר להניח אותו מעל הפריים הקיים.
          </p>
        </header>

        <section className="space-y-6 rounded-xl bg-zinc-900 p-5 md:p-6">
          <div className="space-y-3">
            <p className="text-sm font-medium text-zinc-200">כיוון פריים</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setOrientation("landscape")}
                className={`rounded-lg border px-4 py-3 text-lg font-semibold transition ${
                  orientation === "landscape"
                    ? "border-white bg-white text-black"
                    : "border-zinc-700 bg-zinc-950 text-white"
                }`}
              >
                אופקי
              </button>
              <button
                type="button"
                onClick={() => setOrientation("portrait")}
                className={`rounded-lg border px-4 py-3 text-lg font-semibold transition ${
                  orientation === "portrait"
                    ? "border-white bg-white text-black"
                    : "border-zinc-700 bg-zinc-950 text-white"
                }`}
              >
                אנכי
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="title" className="block text-sm font-medium text-zinc-200">
              כותרת
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="החתונה של דניאל ודור"
              dir="rtl"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg text-white outline-none ring-0 placeholder:text-zinc-500 focus:border-zinc-400"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="previewUpload"
              className="block text-sm font-medium text-zinc-200"
            >
              העלאת תמונה לתצוגה מקדימה
            </label>
            <input
              id="previewUpload"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handlePreviewUpload}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 file:ml-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-zinc-700 file:px-3 file:py-1 file:text-sm file:text-white"
            />
            {previewImageUrl ? (
              <button
                type="button"
                onClick={removePreviewImage}
                className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
              >
                הסר תמונת תצוגה מקדימה
              </button>
            ) : null}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-200">צעד הזזה</label>
            <select
              value={movementStep}
              onChange={(event) => setMovementStep(Number(event.target.value))}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-zinc-400"
            >
              {MOVEMENT_STEPS.map((step) => (
                <option key={step} value={step}>
                  {step}px
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="signature"
              className="block text-sm font-medium text-zinc-200"
            >
              חתימה / טלפון
            </label>
            <input
              id="signature"
              type="text"
              value={signature}
              onChange={(event) => setSignature(event.target.value)}
              placeholder="0521122321"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg text-white outline-none ring-0 placeholder:text-zinc-500 focus:border-zinc-400"
            />
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full rounded-lg bg-emerald-500 px-5 py-4 text-xl font-bold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDownloading ? "מייצר קובץ..." : "הורד PNG שקוף"}
          </button>

          {error ? <p className="text-sm text-red-400">{error}</p> : null}
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">תצוגה מקדימה</h2>
          <div className="mx-auto w-full max-w-3xl">
            <div
              ref={previewFrameRef}
              className="relative w-full overflow-hidden rounded-xl border border-zinc-700"
              style={{ aspectRatio: `${config.width} / ${config.height}` }}
            >
              <div className="absolute inset-0 bg-black">
                {previewImageUrl ? (
                  <img
                    src={previewImageUrl}
                    alt="תצוגה מקדימה"
                    className="h-full w-full object-cover"
                  />
                ) : null}
                <div
                  className="absolute whitespace-nowrap text-white"
                  style={{
                    left: `${titleXPercent}%`,
                    top: `${titleYPercent}%`,
                    fontSize: `${Math.max(
                      8,
                      titleStyle.fontSize * (previewWidth > 0 ? previewWidth / config.width : 1)
                    )}px`,
                    transform: "translate(-50%, -50%)",
                    fontWeight: config.title.fontWeight,
                    fontFamily: titlePreviewFontFamily,
                    color: titleStyle.color,
                    WebkitTextStrokeWidth: titleStyle.strokeEnabled
                      ? `${titleStyle.strokeWidth}px`
                      : "0px",
                    WebkitTextStrokeColor: titleStyle.strokeColor
                  }}
                  dir="rtl"
                >
                  {title || "הכותרת תופיע כאן"}
                </div>

                <div
                  className="absolute whitespace-nowrap"
                  style={{
                    left: `${signatureXPercent}%`,
                    top: `${signatureYPercent}%`,
                    fontSize: `${Math.max(
                      8,
                      signatureStyle.fontSize *
                        (previewWidth > 0 ? previewWidth / config.width : 1)
                    )}px`,
                    fontWeight: config.signature.fontWeight,
                    fontFamily: signaturePreviewFontFamily,
                    color: signatureStyle.color,
                    transform: `translate(-50%, -50%) rotate(${config.signature.rotation}deg)`,
                    WebkitTextStrokeWidth: signatureStyle.strokeEnabled
                      ? `${signatureStyle.strokeWidth}px`
                      : "0px",
                    WebkitTextStrokeColor: signatureStyle.strokeColor
                  }}
                >
                  {signature || "חתימה"}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-zinc-700 bg-zinc-900 p-4">
          <h3 className="text-lg font-semibold">בדיקת פונט לפני הורדה</h3>
          <p
            className="text-2xl text-zinc-100"
            style={{ fontFamily: titlePreviewFontFamily }}
            dir="rtl"
          >
            דוגמה לכותרת
          </p>
          <p
            className="text-2xl text-zinc-100"
            style={{ fontFamily: signaturePreviewFontFamily }}
            dir="rtl"
          >
דוגמה לחתימה
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <TextStyleCard
            title="עריכת כותרת"
            styleState={titleStyle}
            onChange={setTitleStyle}
            onMove={(dx, dy) => moveText(setTitleStyle, dx, dy)}
            onResetPosition={() => resetPosition(setTitleStyle)}
            movementStep={movementStep}
          />

          <TextStyleCard
            title="עריכת חתימה"
            styleState={signatureStyle}
            onChange={setSignatureStyle}
            onMove={(dx, dy) => moveText(setSignatureStyle, dx, dy)}
            onResetPosition={() => resetPosition(setSignatureStyle)}
            movementStep={movementStep}
          />
        </section>
      </div>
    </main>
  );
}
