import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { colors, ui } from "../theme";
import { messageOf } from "../services/api";
import { useFonts } from "expo-font";
function Navigation() {
  const { token, loading, error, restore, logout } = useAuth();
  if (loading || error)
    return (
      <SafeAreaView style={[ui.screen, { justifyContent: "center" }]}>
        <View style={ui.content}>
          <Text style={ui.title}>Hub do Conhecimento</Text>
          {loading ? (
            <ActivityIndicator size="large" color={colors.wine} />
          ) : (
            <>
              <Text style={ui.error} accessibilityRole="alert">
                {error}
              </Text>
              <Pressable
                style={ui.button}
                onPress={() => void restore()}
                accessibilityRole="button"
              >
                <Text style={ui.buttonText}>Tentar novamente</Text>
              </Pressable>
              <Pressable
                style={ui.secondary}
                onPress={() =>
                  void logout().catch((err) =>
                    Alert.alert("Não foi possível sair", messageOf(err)),
                  )
                }
                accessibilityRole="button"
              >
                <Text style={ui.secondaryText}>Voltar ao login</Text>
              </Pressable>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}
export default function RootLayout() {
  const [loaded, fontError] = useFonts({
    BreeSerif: require("../../assets/fonts/BreeSerif-Regular.ttf"),
    FugazOne: require("../../assets/fonts/FugazOne-Regular.ttf"),
  });
  return (
    <SafeAreaProvider>
      {!loaded && !fontError ? (
        <View
          style={[
            ui.screen,
            { alignItems: "center", justifyContent: "center" },
          ]}
        >
          <ActivityIndicator color={colors.wine} size="large" />
        </View>
      ) : (
        <AuthProvider>
          <StatusBar style="dark" />
          <Navigation />
        </AuthProvider>
      )}
    </SafeAreaProvider>
  );
}
