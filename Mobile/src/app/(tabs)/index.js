import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SiteHero } from "../../components/SiteHero";
import { colors, fonts, ui } from "../../theme";
export default function Home() {
  const { width } = useWindowDimensions();
  const narrow = width <= 480;
  return (
    <View style={ui.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <SiteHero title="Banco de Questões" />
        <View
          style={[
            styles.about,
            {
              flexDirection: narrow ? "column" : "row",
              gap: narrow ? 42 : Math.min(180, width * 0.14),
              paddingHorizontal: narrow ? 30 : 42,
            },
          ]}
        >
          <View
            style={[styles.aboutCard, narrow ? { width: "100%" } : { flex: 1 }]}
          >
            <Text
              style={[
                styles.heading,
                {
                  fontSize:
                    width <= 700
                      ? 22.4
                      : Math.max(22.4, Math.min(32, width * 0.026)),
                },
              ]}
            >
              SOBRE NÓS
            </Text>
            <Text
              style={[
                styles.paragraph,
                {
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
          <View
            style={[styles.aboutCard, narrow ? { width: "100%" } : { flex: 1 }]}
          >
            <Text
              style={[
                styles.heading,
                {
                  fontSize:
                    width <= 700
                      ? 22.4
                      : Math.max(22.4, Math.min(32, width * 0.026)),
                },
              ]}
            >
              OBJETIVO
            </Text>
            <Text
              style={[
                styles.paragraph,
                {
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
        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          <Text style={styles.footerText}>Megamind @ SESI-SENAI</Text>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  about: {
    width: "100%",
    maxWidth: 1040,
    alignSelf: "center",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingVertical: 50,
  },
  aboutCard: { maxWidth: 360, alignSelf: "center" },
  heading: {
    fontFamily: fonts.body,
    color: colors.ink,
    textAlign: "center",
    fontWeight: "700",
    marginBottom: 12,
  },
  paragraph: {
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 21,
    textAlign: "center",
    fontWeight: "600",
  },
  footer: {
    minHeight: 67,
    marginTop: "auto",
    backgroundColor: colors.wine,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  footerText: { color: colors.white, fontFamily: fonts.body, fontSize: 13 },
});
