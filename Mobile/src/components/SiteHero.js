import {
  Image,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts } from "../theme";
import { SiteNavbar } from "./SiteNavbar";
export function SiteHero({ title }) {
  const { width, height } = useWindowDimensions();
  const heroHeight = height * (width <= 480 ? 0.62 : width <= 700 ? 0.72 : 1);
  const titleSize =
    width <= 700
      ? Math.max(48, Math.min(80, width * 0.12))
      : Math.max(57.6, Math.min(112, width * 0.08));
  return (
    <View style={{ minHeight: heroHeight }}>
      <Image
        source={require("../../assets/hero.png")}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        resizeMode="cover"
        accessible={false}
      />
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <SiteNavbar />
        <View style={styles.titleArea}>
          <Text
            accessibilityRole="header"
            style={[
              styles.title,
              { fontSize: titleSize, lineHeight: titleSize },
            ]}
          >
            {title}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  titleArea: {
    flex: 1,
    alignItems: "flex-end",
    justifyContent: "flex-end",
    paddingHorizontal: 25,
    paddingBottom: 32,
  },
  title: {
    fontFamily: fonts.display,
    fontWeight: "700",
    color: colors.cream,
    textAlign: "right",
  },
});
