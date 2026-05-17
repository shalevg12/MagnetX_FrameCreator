export type Orientation = "landscape" | "portrait";

type TextConfig = {
  x: number;
  y: number;
  fontSize: number;
  fontWeight: number;
  color: string;
};

type SignatureConfig = TextConfig & {
  rotation: number;
};

type SingleFrameConfig = {
  width: number;
  height: number;
  title: TextConfig;
  signature: SignatureConfig;
};

export const FRAME_CONFIG: Record<Orientation, SingleFrameConfig> = {
  landscape: {
    width: 1200,
    height: 900,
    title: {
      x: 600,
      y: 90,
      fontSize: 46,
      fontWeight: 700,
      color: "#ffffff"
    },
    signature: {
      x: 1160,
      y: 450,
      fontSize: 28,
      fontWeight: 500,
      color: "#ffffff",
      rotation: 90
    }
  },
  portrait: {
    width: 900,
    height: 1200,
    title: {
      x: 450,
      y: 90,
      fontSize: 42,
      fontWeight: 700,
      color: "#ffffff"
    },
    signature: {
      x: 860,
      y: 600,
      fontSize: 26,
      fontWeight: 500,
      color: "#ffffff",
      rotation: 90
    }
  }
};
