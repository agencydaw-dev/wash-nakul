import { useColorScheme } from "react-native";

const light = {
  bg: "#F4F1EA", // ضوء cream
  bgTop: "#FBF7EB", // a breath of warm light at the top of every screen
  bg2: "#EBE6DA",
  surface: "#FFFFFF",
  ink: "#121212", // ضوء black
  muted: "#6B665C",
  line: "#E4DED0",
  brand: "#FCC901", // ضوء yellow
  brand2: "#FFB400",
  brandInk: "#121212", // text on yellow, as in ضوء's yellow panels
  accent: "#E8432F", // chili: the app's own colour, used sparingly to break the yellow
  accent2: "#FF7A3D",
  accentInk: "#FFFFFF",
  amber: "#FFB648",
  plum: "#6E56CF",
  rose: "#E0567F",
  yes: "#139A68",
  yesBg: "#E2F3EA",
  no: "#E5484D",
  noBg: "#FBE7E6",
  glow: "#FCC901",
  shadow: "#2A2414",
};

const dark: typeof light = {
  bg: "#121212",
  bgTop: "#1A1812",
  bg2: "#1C1B19",
  surface: "#1F1E1C",
  ink: "#F4F1EA",
  muted: "#A7A193",
  line: "#2E2C28",
  brand: "#FCC901",
  brand2: "#FFB400",
  brandInk: "#121212",
  accent: "#FF5E47",
  accent2: "#FF8A55",
  accentInk: "#FFFFFF",
  amber: "#FFC261",
  plum: "#9D87F2",
  rose: "#F06C93",
  yes: "#3DD598",
  yesBg: "#133126",
  no: "#FF6B6E",
  noBg: "#3A1A1E",
  glow: "#FCC901",
  shadow: "#000000",
};

export type Colors = typeof light;

/** Avatar fills: saturated enough for white initials in either theme. */
export const avatarColors = ["#E8432F", "#F27A1A", "#139A68", "#6E56CF", "#0E9BD8", "#3A3833"];

/** Font family keys registered in src/app/_layout.tsx via useFonts. */
export const fonts = {
  display: "Display", // Baloo Bhaijaan 2 ExtraBold
  displayBold: "DisplayBold", // Baloo Bhaijaan 2 Bold
  body: "Body", // IBM Plex Sans Arabic Regular
  medium: "BodyMedium",
  semibold: "BodySemiBold",
  bold: "BodyBold",
};

export const radius = { sm: 12, md: 16, lg: 22, xl: 26, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };

export function useTheme() {
  const scheme = useColorScheme();
  const c = scheme === "dark" ? dark : light;
  return {
    c,
    dark: scheme === "dark",
    /** Soft card shadow, cross-platform. */
    shadow: {
      shadowColor: c.shadow,
      shadowOpacity: scheme === "dark" ? 0.35 : 0.06,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 3,
    },
  };
}
