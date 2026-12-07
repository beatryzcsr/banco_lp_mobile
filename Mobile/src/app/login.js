import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useAuth } from "../context/AuthContext";
import { colors, fonts, ui } from "../theme";
import { messageOf } from "../services/api";
export default function Login() {
  const { login } = useAuth();
  const { width, height } = useWindowDimensions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const compact = width <= 480;
  const titleSize = Math.max(80, Math.min(136, width * 0.16));
  async function submit() {
    if (busy) return;
    if (!email.trim() || !password) {
      setError("Preencha e-mail e senha.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={ui.screen}>
      <Image
        source={require("../../assets/hero.png")}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        resizeMode="cover"
        accessible={false}
      />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scroll,
              { paddingHorizontal: compact ? 14 : 20 },
            ]}
          >
            <View
              style={[
                styles.content,
                {
                  transform: [
                    { translateY: -height * (compact ? 0.01 : 0.03) },
                  ],
                },
              ]}
            >
              <Text
                accessibilityRole="header"
                style={[
                  styles.title,
                  { fontSize: titleSize, lineHeight: titleSize * 0.8 },
                ]}
              >
                Login
              </Text>
              <View
                style={[
                  styles.panel,
                  {
                    width: compact
                      ? "100%"
                      : Math.max(300, Math.min(430, width * 0.55)),
                    paddingHorizontal: compact ? 18 : 30,
                  },
                ]}
              >
                <Text style={styles.heading}>Insira seu email e senha</Text>
                {error ? (
                  <Text style={styles.message} accessibilityRole="alert">
                    {error}
                  </Text>
                ) : null}
                <View style={styles.form}>
                  <View style={[styles.formRow, { gap: compact ? 6 : 9 }]}>
                    <MaterialCommunityIcons
                      name="account"
                      size={26}
                      style={{ width: 27 }}
                      color={colors.wine}
                    />
                    <Text style={styles.label}>E-mail</Text>
                    <TextInput
                      accessibilityLabel="E-mail"
                      style={styles.input}
                      value={email}
                      onChangeText={setEmail}
                      placeholder="meu.email@.com.br"
                      placeholderTextColor="#75604e"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      editable={!busy}
                    />
                  </View>
                  <View style={[styles.formRow, { gap: compact ? 6 : 9 }]}>
                    <MaterialCommunityIcons
                      name="key"
                      size={26}
                      style={{ width: 27 }}
                      color={colors.wine}
                    />
                    <Text style={styles.label}>Senha</Text>
                    <TextInput
                      accessibilityLabel="Senha"
                      style={styles.input}
                      value={password}
                      onChangeText={setPassword}
                      placeholder="senha"
                      placeholderTextColor="#75604e"
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="current-password"
                      editable={!busy}
                      onSubmitEditing={() => void submit()}
                      returnKeyType="go"
                    />
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: busy }}
                    disabled={busy}
                    style={[styles.submit, busy && ui.disabled]}
                    onPress={() => void submit()}
                  >
                    {busy ? (
                      <ActivityIndicator color={colors.white} />
                    ) : (
                      <Text style={styles.submitText}>Entrar</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 32,
  },
  content: { width: "100%", maxWidth: 540, alignItems: "center" },
  title: {
    color: colors.cream,
    fontFamily: fonts.display,
    textAlign: "center",
    marginBottom: 28,
  },
  panel: {
    maxWidth: "100%",
    borderRadius: 27,
    paddingTop: 27,
    paddingBottom: 20,
    backgroundColor: colors.cream,
  },
  heading: {
    fontFamily: fonts.body,
    fontWeight: "700",
    fontSize: 18,
    lineHeight: 21.6,
    color: colors.ink,
    textAlign: "center",
    marginBottom: 25,
  },
  form: { gap: 12 },
  formRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { width: 48, fontFamily: fonts.body, fontSize: 14, color: colors.ink },
  input: {
    flex: 1,
    minWidth: 0,
    height: Platform.OS === "web" ? 39 : 44,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: colors.wine,
    borderRadius: 9,
    color: colors.ink,
    fontFamily: fonts.body,
    fontSize: Platform.OS === "web" ? 12.48 : 14,
    backgroundColor: colors.cream,
  },
  submit: {
    alignSelf: "center",
    width: 205,
    minHeight: Platform.OS === "web" ? 38 : 44,
    borderRadius: 9,
    backgroundColor: colors.wine,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    fontFamily: fonts.body,
    fontSize: Platform.OS === "web" ? 12.8 : 14,
    color: colors.white,
  },
  message: {
    color: colors.wine,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: -12,
    marginBottom: 12,
  },
});
