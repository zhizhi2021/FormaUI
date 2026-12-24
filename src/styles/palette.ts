export type FormaTheme = "light" | "dark";
export type FormaAccent = "glacier" | "mono";

export interface FormaPaletteTokens {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  accent: string;
}

// Native color inputs and clipboard consumers require six-digit hex strings.
function toHex(red: number, green: number, blue: number) {
  return "#" + [red, green, blue]
    .map(channel => channel.toString(16).padStart(2, "0"))
    .join("").toUpperCase();
}

export const FORMA_PALETTE: Readonly<
  Record<FormaAccent, Readonly<Record<FormaTheme, FormaPaletteTokens>>>
> = {
  glacier: {
    light: {
      bg: toHex(244, 246, 249),
      surface: toHex(255, 255, 255),
      surface2: toHex(233, 238, 245),
      ink: toHex(15, 23, 42),
      accent: toHex(37, 99, 235),
    },
    dark: {
      bg: toHex(11, 15, 23),
      surface: toHex(19, 25, 36),
      surface2: toHex(28, 36, 51),
      ink: toHex(248, 250, 252),
      accent: toHex(59, 130, 246),
    },
  },
  mono: {
    light: {
      bg: toHex(245, 245, 247),
      surface: toHex(255, 255, 255),
      surface2: toHex(235, 235, 237),
      ink: toHex(29, 29, 31),
      accent: toHex(29, 29, 31),
    },
    dark: {
      bg: toHex(10, 10, 11),
      surface: toHex(20, 20, 22),
      surface2: toHex(30, 30, 33),
      ink: toHex(245, 245, 247),
      accent: toHex(245, 245, 247),
    },
  },
};

export const DEFAULT_SWATCHES = [
  FORMA_PALETTE.glacier.light.accent,
  FORMA_PALETTE.glacier.dark.accent,
  toHex(14, 165, 233),
  toHex(5, 150, 105),
  toHex(16, 185, 129),
  toHex(217, 119, 6),
  toHex(220, 38, 38),
  toHex(124, 58, 237),
  FORMA_PALETTE.mono.light.ink,
  toHex(71, 85, 105),
];
