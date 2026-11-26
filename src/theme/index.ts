import { useColorScheme } from "react-native";

const light = {
  bg: "#FBF5F2",
  bg2: "#F3EAE6",
  surface: "#FFFFFF",
  ink: "#1F1622",
  muted: "#7B6F7A",
  line: "#EDE2DD",
  brand: "#F0443A",
  brand2: "#FF8A3D",
  brandInk: "#FFFFFF",
  amber: "#FFB648",
  plum: "#8B5CF6",
  rose: "#EC4F8B",
  yes: "#12A26E",
  yesBg: "#E3F5EC",
  no: "#E5484D",
  noBg: "#FDE9E9",
  shadow: "#1F1622",
};

const dark: typeof light = {
  bg: "#141016",
  bg2: "#1C171F",
  surface: "#221C26",
  ink: "#F7EFF3",
  muted: "#AA9CA7",
  line: "#342B38",
  brand: "#FF5A4E",
  brand2: "#FF9A52",
  brandInk: "#FFFFFF",
  amber: "#FFC261",
  plum: "#A78BFA",
  rose: "#F472B6",
  yes: "#3DD598",
  yesBg: "#133126",
  no: "#FF6B6E",
  noBg: "#3A1A1E",
  shadow: "#000000",
};

export type Colors = typeof light;

/** Avatar fills: saturated enough for white initials in either theme. */
export const avatarColors = ["#F0443A", "#F27A1A", "#12A26E", "#8B5CF6", "#0E9BD8", "#DB2777"];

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
      shadowOpacity: scheme === "dark" ? 0.35 : 0.08,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 3,
    },
  };
}
