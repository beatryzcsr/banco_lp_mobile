// Importa os componentes necessários do React Native.
import {
  ScrollView, // Permite rolar o conteúdo da tela.
  StyleSheet, // Organiza os estilos dos componentes.
  Text, // Exibe textos na tela.
  useWindowDimensions, // Obtém as dimensões da janela.
  View, // Cria áreas e organiza os elementos.
} from "react-native";

// Importa o SafeAreaView para respeitar os limites seguros da tela.
import { SafeAreaView } from "react-native-safe-area-context";

// Importa os componentes e as configurações visuais do projeto.
import { SiteHero } from "../../components/SiteHero";
import { colors, fonts, ui } from "../../theme";

// Define a tela inicial do aplicativo.
export default function Home() {

  // Obtém a largura atual da tela.
  const { width } = useWindowDimensions();

  // Verifica se a tela possui largura de até 480 pixels.
  const narrow = width <= 480;

  return (
     // View principal que utiliza o estilo geral da página.
    <View style={ui.page}>
       {/* Permite rolar a página quando o conteúdo ultrapassa a tela. */}
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>

         {/* Exibe o título principal da página inicial. */}
        <SiteHero title="Banco de Questões" />

        {/* Seção que apresenta informações sobre o grupo e o projeto. */}
        <View
          style={[
            styles.about,
            {
              // Organiza os cartões em coluna em telas pequenas e em linha nas maiores.
              flexDirection: narrow ? "column" : "row",

              // Define o espaçamento entre os cartões conforme a largura da tela.
              gap: narrow ? 42 : Math.min(180, width * 0.14),

              // Ajusta o espaçamento horizontal conforme o tamanho da tela.
              paddingHorizontal: narrow ? 30 : 42,
            },
          ]}
        >

          {/* Primeiro cartão: apresentação do grupo. */}
          <View
            style={[styles.aboutCard, narrow ? { width: "100%" } : { flex: 1 }]}
          >
            <Text
              style={[
                styles.heading,
                {
                  // Ajusta o tamanho do título conforme a largura da tela.
                  fontSize:
                    width <= 700
                      ? 22.4
                      : Math.max(22.4, Math.min(32, width * 0.026)),
                },
              ]}
            >
              SOBRE NÓS
            </Text>
            
            {/* Texto com a apresentação da equipe Megamind. */}
            <Text
              style={[
                styles.paragraph,
                {
                  // Ajusta o tamanho e o espaçamento das linhas do texto.
                  fontSize: width <= 700 ? 14.88 : 17.92,
                  lineHeight: width <= 700 ? 19.05 : 23,
                },
              ]}
            >
              Nós somos o Megamind, uma equipe de programadoras focadas no
              desenvolvimento de sistemas. Nosso grupo contém cinco estudantes
              da rede SESI - SENAI da cidade de Vinhedo. Esse projeto foi
              desenvolvido durante nosso último ano escolar, o terceiro ano.
            </Text>
          </View>

           {/* Segundo cartão: apresenta o objetivo do projeto. */}
          <View
            style={[styles.aboutCard, narrow ? { width: "100%" } : { flex: 1 }]}
          >
            <Text
              style={[
                styles.heading,
                {
                  // Ajusta o tamanho do título conforme a largura da tela.
                  fontSize:
                    width <= 700
                      ? 22.4
                      : Math.max(22.4, Math.min(32, width * 0.026)),
                },
              ]}
            >
              OBJETIVO
            </Text>

            {/* Texto explicando a finalidade da plataforma. */}
            <Text
              style={[
                styles.paragraph,
                {
                  // Ajusta o tamanho e o espaçamento das linhas do texto.
                  fontSize: width <= 700 ? 14.88 : 17.92,
                  lineHeight: width <= 700 ? 19.05 : 23,
                },
              ]}
            >
              Nosso objetivo é promover uma plataforma de acesso a questões de
              Língua Portuguesa, com foco em Gramática e Literatura, para
              vestibulandos. Esse projeto servirá como avaliação do grupo,
              servindo como patamar para a conclusão do curso SENAI.
            </Text>
          </View>
        </View>
        {/* Rodapé da página, respeitando a área segura inferior da tela. */}
        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          <Text style={styles.footerText}>Megamind @ SESI-SENAI</Text>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

// Define os estilos utilizados na página inicial.
const styles = StyleSheet.create({

  // Estilo da seção que contém os cartões SOBRE NÓS e OBJETIVO.
  about: {
    width: "100%",
    maxWidth: 1040, // Limita a largura máxima da seção.
    alignSelf: "center", // Centraliza a seção horizontalmente.
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingVertical: 50, // Espaçamento vertical interno.
  },

  // Estilo individual dos cartões de apresentação.
  aboutCard: { 
    maxWidth: 360, 
    alignSelf: "center" 
  },

  // Estilo dos títulos dos cartões.
  heading: {
    fontFamily: fonts.body,
    color: colors.ink,
    textAlign: "center",
    fontWeight: "700",
    marginBottom: 12,
  },

  // Estilo dos textos descritivos.
  paragraph: {
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 21,
    textAlign: "center",
    fontWeight: "600",
  },

  // Estilo da área do rodapé.
  footer: {
    minHeight: 67,
    marginTop: "auto", // Mantém o rodapé na parte inferior quando há espaço.
    backgroundColor: colors.wine,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },

  // Estilo do texto exibido no rodapé.
  footerText: { 
    color: colors.white, 
    fontFamily: fonts.body, 
    fontSize: 13 
  },
});
