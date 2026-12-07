// Importa o Platform para identificar o sistema operacional em execução
// e o StyleSheet para organizar os estilos dos componentes.
import { Platform, StyleSheet } from "react-native";

// Define a paleta de cores utilizada na identidade visual do aplicativo.
export const colors = {
  wine: "#46151b",   // Vinho: utilizado em títulos, botões e destaques.
  cream: "#fbde9c",  // Creme: utilizado principalmente nos fundos.
  rose: "#c0484a",   // Rosa avermelhado: cor complementar.
  orange: "#f68b51", // Laranja: utilizado em elementos de destaque.
  white: "#ffffff",  // Branco: utilizado em textos e bordas.
  ink: "#000000",    // Preto: utilizado em textos principais.
  border: "#17201c", // Cor escura: utilizada nas bordas.
};

// Define as fontes utilizadas nos diferentes elementos do aplicativo.
export const fonts = {
  // Fonte principal utilizada nos textos em geral.
  body: "BreeSerif",

  // Fonte utilizada em títulos e elementos de destaque.
  display: "FugazOne",

  // Define a fonte das questões conforme o sistema operacional.
  // No Android, utiliza uma fonte serifada padrão.
  // Nos demais sistemas, utiliza Georgia.
  question: Platform.OS === "android" ? "serif" : "Georgia",
};

// Cria e organiza os estilos reutilizáveis do aplicativo.
// Dessa forma, diferentes componentes podem utilizar a mesma aparência.
export const ui = StyleSheet.create({

  // Estilo básico de uma tela.
  // flex: 1 faz o componente ocupar todo o espaço disponível.
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },

  // Estilo principal das páginas.
  page: {
    flex: 1,
    backgroundColor: colors.cream,
    borderWidth: 3,
    borderColor: colors.border,
  },

  // Estilo da área de conteúdo.
  content: {
    padding: 22,       // Espaçamento interno de 22 unidades.
    gap: 20,           // Espaçamento entre os elementos.
    width: "100%",     // Ocupa toda a largura disponível.
    maxWidth: 720,     // Limita a largura máxima do conteúdo.
    alignSelf: "center", // Centraliza o conteúdo horizontalmente.
  },

  // Estilo padrão dos títulos.
  title: {
    color: colors.wine,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 40, // Define a altura da linha do texto.
  },

  // Estilo padrão dos textos e parágrafos.
  body: {
    color: colors.ink,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
  },

  // Estilo utilizado em rótulos e pequenas identificações.
  label: {
    color: colors.wine,
    fontFamily: fonts.body,
    fontSize: 14,
  },

  // Estilo principal dos botões.
  button: {
    backgroundColor: colors.wine,
    borderRadius: 9, // Arredonda os cantos.
    padding: 12,     // Espaçamento interno.
    minHeight: 44,   // Define a altura mínima.
    alignItems: "center",
    justifyContent: "center",
  },

  // Estilo do texto dentro dos botões principais.
  buttonText: {
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 16,
  },

  // Estilo dos botões secundários.
  // Diferentemente do botão principal, utiliza fundo transparente
  // e uma borda na cor vinho.
  secondary: {
    borderWidth: 1,
    borderColor: colors.wine,
    borderRadius: 9,
    padding: 12,
    minHeight: 44,
    alignItems: "center",
  },

  // Estilo do texto dos botões secundários.
  secondaryText: {
    color: colors.wine,
    fontFamily: fonts.body,
    fontSize: 15,
  },

  // Estilo utilizado para apresentar mensagens de erro.
  error: {
    color: colors.wine,
    backgroundColor: "#fce5df",
    padding: 14,
    borderRadius: 9,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
  },

  // Estilo utilizado para indicar que um elemento está desabilitado.
  // A opacidade de 0.5 deixa o elemento visualmente mais transparente.
  disabled: {
    opacity: 0.5,
  },
});