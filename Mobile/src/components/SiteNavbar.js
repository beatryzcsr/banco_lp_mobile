import { Link, usePathname } from "expo-router";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { messageOf } from "../services/api";
import { colors, fonts } from "../theme";
const links = [
  { label: "Banco", href: "/" },
  { label: "Literatura", href: "/literatura" },
  { label: "Gramática", href: "/gramatica" },
];
export function SiteNavbar() {
  const { width } = useWindowDimensions();
  const { logout } = useAuth();
  const pathname = usePathname();
  const mobile = width <= 600;
  return (
    <View
      style={[
        styles.header,
        {
          paddingHorizontal:
            width <= 420 ? 6 : mobile ? 10 : width <= 900 ? 12 : 16,
        },
      ]}
    >
      <View style={[styles.row, { gap: width <= 420 ? 5 : mobile ? 7 : 10 }]}>
        <View style={[styles.navigation, { minHeight: mobile ? 42 : 48 }]}>
          {links.map(({ label, href }) => (
            <Link href={href} asChild key={href}>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={label}
                accessibilityState={{ selected: pathname === href }}
                style={styles.link}
              >
                <Text
                  style={[
                    styles.linkText,
                    {
                      fontSize: mobile
                        ? 14
                        : Math.min(28.8, Math.max(16, width * 0.02)),
                      color: pathname === href ? colors.wine : colors.ink,
                    },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            </Link>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            void logout().catch((err) =>
              Alert.alert("Não foi possível sair", messageOf(err)),
            )
          }
          style={[
            styles.logout,
            {
              minWidth:
                width <= 420 ? 66 : mobile ? 88 : width <= 900 ? 108 : 128,
              minHeight: mobile ? 42 : 48,
              paddingHorizontal: mobile ? 6 : 18,
            },
          ]}
        >
          <Text style={[styles.logoutText, { fontSize: mobile ? 14 : 16 }]}>
            Logout
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  header: { width: "100%", paddingTop: 9 },
  row: { flexDirection: "row", alignItems: "center" },
  navigation: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: colors.cream,
    borderRadius: 10,
    paddingHorizontal: 5,
  },
  link: {
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 2,
  },
  linkText: { fontFamily: fonts.body, textAlign: "center" },
  logout: {
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: 9,
    backgroundColor: colors.orange,
    justifyContent: "center",
    alignItems: "center",
  },
  logoutText: { color: colors.white, fontFamily: fonts.body },
});
