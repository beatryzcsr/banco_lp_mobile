// Importa os componentes necessários para configurar a navegação e a interface.
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { 
  ActivityIndicator, // Exibe um indicador de carregamento.
  Alert, // Exibe mensagens de alerta.
  Pressable, // Cria elementos clicáveis.
  Text, // Exibe textos.
  View  // Organiza os elementos na tela.
} from "react-native";

// Importa os componentes responsáveis pelas áreas seguras da tela.
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// Importa o contexto de autenticação e o hook para acessar seus dados.
import { AuthProvider, useAuth } from "../context/AuthContext";

// Importa as configurações de cores e estilos gerais do aplicativo.
import { colors, ui } from "../theme";

// Importa a função responsável por extrair mensagens de erro.
import { messageOf } from "../services/api";

// Importa o hook responsável pelo carregamento das fontes personalizadas.
import { useFonts } from "expo-font";

// Define o componente responsável pelo controle da navegação.
function Navigation() {

  // Obtém o token, o estado de carregamento, os erros e as funções de autenticação.
  const { token, loading, error, restore, logout } = useAuth();

  // Verifica se os dados ainda estão carregando ou se ocorreu algum erro.
  if (loading || error)
    return (
      
      // Exibe uma tela centralizada durante o carregamento ou em caso de erro.
      <SafeAreaView style={[ui.screen, { justifyContent: "center" }]}>
        <View style={ui.content}>

          {/* Exibe o título do aplicativo. */}
          <Text style={ui.title}>Hub do Conhecimento</Text>

          {/* Verifica se o aplicativo ainda está carregando. */}
          {loading ? (
            // Mostra um indicador de carregamento.
            <ActivityIndicator size="large" color={colors.wine} />
          ) : (
            <>
              {/* Exibe a mensagem de erro quando ocorre uma falha. */}
              <Text style={ui.error} accessibilityRole="alert">
                {error}
              </Text>

              {/* Botão para tentar recuperar a autenticação novamente. */}
              <Pressable
                style={ui.button}
                onPress={() => void restore()}
                accessibilityRole="button"
              >
                <Text style={ui.buttonText}>Tentar novamente</Text>
              </Pressable>

              {/* Botão para encerrar a sessão e retornar ao login. */}
              <Pressable
                style={ui.secondary}
                onPress={() =>
                  void logout().catch((err) =>
                    // Exibe um alerta caso não seja possível sair.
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

  // Configura a navegação conforme o estado de autenticação do usuário.
  return (
    <Stack screenOptions={{ headerShown: false }}>

      {/* Permite acessar as telas principais somente quando existe um token. */}
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>

      {/* Permite acessar a tela de login quando não existe um token. */}
      <Stack.Protected guard={!token}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

// Define o layout principal de todo o aplicativo.
export default function RootLayout() {

  // Carrega as fontes personalizadas utilizadas no projeto.
  const [loaded, fontError] = useFonts({
    BreeSerif: require("../../assets/fonts/BreeSerif-Regular.ttf"),
    FugazOne: require("../../assets/fonts/FugazOne-Regular.ttf"),
  });
  return (
    // Disponibiliza o contexto de área segura para o aplicativo inteiro.
    <SafeAreaProvider>

      {/* Verifica se as fontes ainda estão carregando ou se ocorreu um erro. */}
      {!loaded && !fontError ? (
        // Exibe um indicador enquanto as fontes estão sendo carregadas.
        <View
          style={[
            ui.screen,
            { alignItems: "center", justifyContent: "center" },
          ]}
        >
          <ActivityIndicator color={colors.wine} size="large" />
        </View>
      ) : (
         // Disponibiliza o contexto de autenticação para os demais componentes.
        <AuthProvider>

          {/* Configura a aparência da barra de status do dispositivo. */}
          <StatusBar style="dark" />

          {/* Renderiza a navegação e controla o acesso às telas. */}
          <Navigation />
        </AuthProvider>
      )}
    </SafeAreaProvider>
  );
}
