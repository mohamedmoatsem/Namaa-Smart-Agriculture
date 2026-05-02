const colors = {
  light: {
    text: "#0F1A0C",
    tint: "#2E7D32",

    background: "#F4F7F3",
    foreground: "#0F1A0C",

    card: "#FFFFFF",
    cardForeground: "#0F1A0C",

    // Brand greens
    primary: "#2E7D32",
    primaryLight: "#43A047",
    primaryDark: "#1B5E20",
    primaryForeground: "#FFFFFF",

    secondary: "#EDF5ED",
    secondaryForeground: "#1B5E20",

    muted: "#EEF2EC",
    mutedForeground: "#6B7A65",

    // Accent / premium (amber)
    accent: "#F59E0B",
    accentForeground: "#FFFFFF",
    accentLight: "#FEF3C7",

    // Feedback
    destructive: "#DC2626",
    destructiveForeground: "#FFFFFF",
    success: "#16A34A",
    warning: "#D97706",
    danger: "#DC2626",

    // Premium
    premium: "#F59E0B",
    premiumBg: "#FFFBEB",
    premiumBorder: "#FCD34D",

    // Layout
    border: "#DDE8DB",
    input: "#F0F4EF",
    surface: "#F4F7F3",
    surfaceElevated: "#FFFFFF",
  },

  // Gradient pairs used throughout the app
  gradients: {
    primary: ["#1B5E20", "#2E7D32"] as [string, string],
    primaryLight: ["#2E7D32", "#43A047"] as [string, string],
    premium: ["#E65100", "#F59E0B"] as [string, string],
    card: ["#FFFFFF", "#F8FBF7"] as [string, string],
  },

  radius: 14,
};

export default colors;
