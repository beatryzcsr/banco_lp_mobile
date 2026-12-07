// Importa o hook useState para controlar os estados da tela.
import { useState } from "react";

// Importa os componentes e recursos necessários do React Native.
import {
  ActivityIndicator, // Exibe um indicador de carregamento.
  Image, // Exibe imagens.
  KeyboardAvoidingView, // Evita que o teclado cubra os campos.
  Platform, // Identifica a plataforma em execução.
  Pressable, // Cria elementos clicáveis.
  ScrollView, // Permite rolar o conteúdo da tela.
  StyleSheet, // Organiza os estilos.
  Text, // Exibe textos.
  TextInput, // Cria campos para digitação.
  useWindowDimensions, // Obtém as dimensões da tela.
  View, // Organiza os elementos visuais.
} from "react-native";

// Importa o SafeAreaView para respeitar os limites seguros da tela.
import { SafeAreaView } from "react-native-safe-area-context";

// Importa os ícones utilizados no formulário.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

// Importa o contexto de autenticação.
import { useAuth } from "../context/AuthContext";

// Importa as cores, fontes e estilos gerais do projeto.
import { colors, fonts, ui } from "../theme";

// Importa a função responsável por tratar mensagens de erro.
import { messageOf } from "../services/api";

// Define a tela de login do aplicativo.
export default function Login() {

  // Obtém a função responsável por realizar o login.
  const { login } = useAuth();

  // Obtém a largura e a altura da tela.
  const { width, height } = useWindowDimensions();

  // Cria os estados para armazenar o e-mail e a senha digitados.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Controla se o processo de login está em andamento.
  const [busy, setBusy] = useState(false);

  // Armazena possíveis mensagens de erro.
  const [error, setError] = useState("");

  // Verifica se a tela possui largura reduzida.
  const compact = width <= 480;
  
  // Calcula o tamanho do título de acordo com a largura da tela.
  const titleSize = Math.max(80, Math.min(136, width * 0.16));

  // Função assíncrona responsável por realizar a autenticação.
  async function submit() {

    // Impede novas tentativas enquanto o login estiver em andamento.
    if (busy) return;

    // Verifica se o e-mail ou a senha estão vazios.
    if (!email.trim() || !password) {
      setError("Preencha e-mail e senha.");
      return;
    }

    // Ativa o estado de carregamento e limpa erros anteriores.
    setBusy(true);
    setError("");
    try {
      // Envia o e-mail e a senha para a função de autenticação.
      await login(email, password);
    } catch (err) {
      // Armazena a mensagem caso ocorra algum erro no login.
      setError(messageOf(err));
    } finally {
      // Finaliza o estado de carregamento, independentemente do resultado.
      setBusy(false);
    }
  }
  return (

    // View principal que utiliza o estilo geral da tela.
    <View style={ui.screen}>

      {/* Imagem utilizada como plano de fundo da tela de login. */}
      <Image
        source={require("../../assets/hero.png")}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        resizeMode="cover"
        accessible={false}
      />

      {/* Respeita os limites seguros da tela. */}
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/* Ajusta o conteúdo para que o teclado não cubra os campos. */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >

          {/* Permite rolar a tela e mantém os campos acessíveis com o teclado aberto. */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.scroll,
              { paddingHorizontal: compact ? 14 : 20 },
            ]}
          >

            {/* Agrupa o título e o formulário de login. */}
            <View
              style={[
                styles.content,
                {
                  // Ajusta a posição vertical conforme a altura da tela.
                  transform: [
                    { translateY: -height * (compact ? 0.01 : 0.03) },
                  ],
                },
              ]}
            >
              {/* Exibe o título principal da tela. */}
              <Text
                accessibilityRole="header"
                style={[
                  styles.title,
                  { fontSize: titleSize, lineHeight: titleSize * 0.8 },
                ]}
              >
                Login
              </Text>

              {/* Painel que contém os campos de autenticação. */}
              <View
                style={[
                  styles.panel,
                  {
                    // Ajusta a largura do formulário conforme o dispositivo.
                    width: compact
                      ? "100%"
                      : Math.max(300, Math.min(430, width * 0.55)),
                    // Ajusta o espaçamento interno do painel.
                    paddingHorizontal: compact ? 18 : 30,
                  },
                ]}
              >

                {/* Orientação apresentada acima dos campos. */}
                <Text style={styles.heading}>Insira seu email e senha</Text>

                {/* Exibe uma mensagem somente quando existe algum erro. */}
                {error ? (
                  <Text style={styles.message} accessibilityRole="alert">
                    {error}
                  </Text>
                ) : null}
                
                {/* Agrupa os campos e o botão de login. */}
                <View style={styles.form}>
                  {/* Primeira linha do formulário: campo de e-mail. */}
                  <View style={[styles.formRow, { gap: compact ? 6 : 9 }]}>
                    {/* Ícone de usuário. */}
                    <MaterialCommunityIcons
                      name="account"
                      size={26}
                      style={{ width: 27 }}
                      color={colors.wine}
                    />

                    {/* Identificação do campo de e-mail. */}
                    <Text style={styles.label}>E-mail</Text>

                    {/* Campo para digitar o e-mail do usuário. */}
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

                  {/* Segunda linha do formulário: campo de senha. */}
                  <View style={[styles.formRow, { gap: compact ? 6 : 9 }]}>

                    {/* Ícone de chave para representar a senha. */}
                    <MaterialCommunityIcons
                      name="key"
                      size={26}
                      style={{ width: 27 }}
                      color={colors.wine}
                    />

                    {/* Identificação do campo de senha. */}
                    <Text style={styles.label}>Senha</Text>

                     {/* Campo para digitar a senha do usuário. */}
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

                      // Permite realizar o login ao pressionar Enter no teclado.
                      onSubmitEditing={() => void submit()}
                      returnKeyType="go"
                    />
                  </View>

                  {/* Botão responsável por iniciar o processo de login. */}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: busy }}
                    disabled={busy}
                    style={[styles.submit, busy && ui.disabled]}
                    onPress={() => void submit()}
                  >
                    {/* Mostra o carregamento ou o texto do botão. */}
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

// Define os estilos visuais utilizados na tela de login.
const styles = StyleSheet.create({

  // Estilo da área de rolagem.
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 32,
  },

  // Estilo do agrupamento principal de conteúdo.
  content: { width: "100%", maxWidth: 540, alignItems: "center" },

  // Estilo do título Login.
  title: {
    color: colors.cream,
    fontFamily: fonts.display,
    textAlign: "center",
    marginBottom: 28,
  },

  // Estilo do painel que contém o formulário.
  panel: {
    maxWidth: "100%",
    borderRadius: 27,
    paddingTop: 27,
    paddingBottom: 20,
    backgroundColor: colors.cream,
  },

  // Estilo do texto de orientação.
  heading: {
    fontFamily: fonts.body,
    fontWeight: "700",
    fontSize: 18,
    lineHeight: 21.6,
    color: colors.ink,
    textAlign: "center",
    marginBottom: 25,
  },

  // Define o espaçamento entre os elementos do formulário.
  form: { gap: 12 },

  // Organiza cada linha do formulário horizontalmente.
  formRow: { flexDirection: "row", alignItems: "center", gap: 8 },

  // Estilo dos nomes dos campos.
  label: { width: 48, fontFamily: fonts.body, fontSize: 14, color: colors.ink },

  // Estilo dos campos de digitação.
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

  // Estilo do botão Entrar.
  submit: {
    alignSelf: "center",
    width: 205,
    minHeight: Platform.OS === "web" ? 38 : 44,
    borderRadius: 9,
    backgroundColor: colors.wine,
    alignItems: "center",
    justifyContent: "center",
  },

  // Estilo do texto dentro do botão.
  submitText: {
    fontFamily: fonts.body,
    fontSize: Platform.OS === "web" ? 12.8 : 14,
    color: colors.white,
  },

  // Estilo das mensagens de erro.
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
