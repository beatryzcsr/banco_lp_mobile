import { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { colors, fonts, ui } from "../theme";
export function FilterSelect({ label, value, placeholder, options, onChange }) {
  const [open, setOpen] = useState(false);
  const { width } = useWindowDimensions();
  const stacked = width <= 700;
  function select(next) {
    onChange(next);
    setOpen(false);
  }
  return (
    <View style={[styles.group, { flex: stacked ? undefined : 1 }]}>
      <Text
        style={[
          styles.label,
          {
            width: stacked ? 112 : undefined,
            fontSize: stacked ? 20 : Math.max(20, Math.min(32, width * 0.025)),
          },
        ]}
      >
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label + ": " + (value || placeholder)}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={[styles.select, { minHeight: stacked ? 46 : 54 }]}
      >
        <Text numberOfLines={1} style={styles.value}>
          {value || placeholder}
        </Text>
        <MaterialCommunityIcons
          name="chevron-left"
          size={23}
          color={colors.white}
        />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar opções"
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
          />
          <SafeAreaView
            edges={["bottom"]}
            style={styles.sheet}
            accessibilityViewIsModal
          >
            <View style={styles.heading}>
              <Text style={[ui.title, { fontSize: 24 }]}>{label}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar opções"
                onPress={() => setOpen(false)}
                style={{ padding: 12 }}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={colors.wine}
                />
              </Pressable>
            </View>
            <FlatList
              data={["", ...options]}
              keyExtractor={(item) => item || "todos"}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel={item || placeholder}
                  accessibilityState={{ checked: value === item }}
                  onPress={() => select(item)}
                  style={[
                    styles.option,
                    value === item && { backgroundColor: "#f4c78b" },
                  ]}
                >
                  <Text style={[ui.body, { flex: 1 }]}>
                    {item || placeholder}
                  </Text>
                  {value === item && (
                    <MaterialCommunityIcons
                      name="check"
                      size={22}
                      color={colors.wine}
                    />
                  )}
                </Pressable>
              )}
            />
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  group: { flexDirection: "row", alignItems: "center", gap: 16, minWidth: 0 },
  label: { fontFamily: fonts.question, color: colors.white, fontWeight: "700" },
  select: {
    flex: 1,
    minWidth: 0,
    borderRadius: 24,
    backgroundColor: colors.rose,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 18,
    paddingRight: 10,
    gap: 8,
  },
  value: {
    flex: 1,
    color: colors.white,
    fontFamily: fonts.question,
    fontSize: 15,
    fontWeight: "700",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(20, 5, 8, 0.5)",
    justifyContent: "center",
    padding: 20,
  },
  sheet: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "80%",
    alignSelf: "center",
    backgroundColor: colors.cream,
    borderRadius: 14,
    padding: 16,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  option: {
    padding: 16,
    borderRadius: 8,
    minHeight: 48,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
});
