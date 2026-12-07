import { Platform, StyleSheet } from "react-native";
export const colors = {
  wine: "#46151b",
  cream: "#fbde9c",
  rose: "#c0484a",
  orange: "#f68b51",
  white: "#ffffff",
  ink: "#000000",
  border: "#17201c",
};
export const fonts = {
  body: "BreeSerif",
  display: "FugazOne",
  question: Platform.OS === "android" ? "serif" : "Georgia",
};
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  page: {
    flex: 1,
    backgroundColor: colors.cream,
    borderWidth: 3,
    borderColor: colors.border,
  },
  content: {
    padding: 22,
    gap: 20,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  title: {
    color: colors.wine,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 40,
  },
  body: {
    color: colors.ink,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
  },
  label: { color: colors.wine, fontFamily: fonts.body, fontSize: 14 },
  button: {
    backgroundColor: colors.wine,
    borderRadius: 9,
    padding: 12,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: colors.white, fontFamily: fonts.body, fontSize: 16 },
  secondary: {
    borderWidth: 1,
    borderColor: colors.wine,
    borderRadius: 9,
    padding: 12,
    minHeight: 44,
    alignItems: "center",
  },
  secondaryText: { color: colors.wine, fontFamily: fonts.body, fontSize: 15 },
  error: {
    color: colors.wine,
    backgroundColor: "#fce5df",
    padding: 14,
    borderRadius: 9,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
  },
  disabled: { opacity: 0.5 },
});
