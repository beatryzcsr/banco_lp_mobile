// Importa os componentes necessários do React Native.
import {
  Image, // Exibe imagens.
  StyleSheet, // Organiza os estilos.
  Text, // Exibe textos.
  useWindowDimensions, // Obtém as dimensões da tela.
  View, // Organiza os elementos visuais.
} from "react-native";

// Importa o SafeAreaView para respeitar os limites seguros da tela.
import { SafeAreaView } from "react-native-safe-area-context";

// Importa as cores e fontes utilizadas no projeto.
import { colors, fonts } from "../theme";

// Importa a barra de navegação do site.
import { SiteNavbar } from "./SiteNavbar";

// Define o componente responsável pelo cabeçalho principal das páginas.
export function SiteHero({ title }) {

  // Obtém a largura e a altura da tela.
  const { width, height } = useWindowDimensions();

  // Calcula a altura do cabeçalho conforme o tamanho da tela.
  // Telas menores recebem uma altura proporcionalmente reduzida.
  const heroHeight = height * (width <= 480 ? 0.62 : width <= 700 ? 0.72 : 1);

  // Calcula o tamanho do título de acordo com a largura da tela.
  const titleSize =
    width <= 700
      ? Math.max(48, Math.min(80, width * 0.12))
      : Math.max(57.6, Math.min(112, width * 0.08));

  return (
    // Área principal do cabeçalho com altura adaptável.
    <View style={{ minHeight: heroHeight }}>

      {/* Imagem utilizada como plano de fundo do cabeçalho. */}
      <Image
        source={require("../../assets/hero.png")}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        resizeMode="cover"
        accessible={false}
      />

      {/* Respeita a área segura superior da tela. */}
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>

        {/* Exibe a barra de navegação do aplicativo. */}
        <SiteNavbar />

        {/* Área responsável por posicionar o título do cabeçalho. */}
        <View style={styles.titleArea}>

          {/* Exibe o título recebido pelo componente. */}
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

// Define os estilos visuais do cabeçalho.
const styles = StyleSheet.create({

  // Estilo da área que contém o título.
  titleArea: {
    flex: 1,
    alignItems: "flex-end", // Alinha o título à direita.
    justifyContent: "flex-end", // Posiciona o título na parte inferior.
    paddingHorizontal: 25,
    paddingBottom: 32,
  },

  // Estilo do texto principal do cabeçalho.
  title: {
    fontFamily: fonts.display,
    fontWeight: "700",
    color: colors.cream,
    textAlign: "right",
  },
});