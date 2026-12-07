// Importa o Link e o usePathname do Expo Router.
// Link permite navegar entre as telas do aplicativo.
// usePathname identifica qual é a rota que está aberta atualmente.
import { Link, usePathname } from "expo-router";

// Importa os componentes e recursos necessários do React Native.
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

// Importa o contexto de autenticação para acessar a função de logout.
import { useAuth } from "../context/AuthContext";

// Importa messageOf, responsável por obter uma mensagem de erro legível.
import { messageOf } from "../services/api";

// Importa as cores e fontes utilizadas na identidade visual do aplicativo.
import { colors, fonts } from "../theme";

// Define os links de navegação disponíveis no cabeçalho do site.
// Cada item possui um texto (label) e o endereço da respectiva tela (href).
const links = [
  { label: "Banco", href: "/" },
  { label: "Literatura", href: "/literatura" },
  { label: "Gramática", href: "/gramatica" },
];

// Componente responsável por exibir a barra de navegação do site.
export function SiteNavbar() {
  // Obtém a largura da tela para adaptar o layout a diferentes dispositivos.
  const { width } = useWindowDimensions();

  // Obtém a função logout do contexto de autenticação.
  const { logout } = useAuth();

  // Identifica o caminho da tela que está aberta no momento.
  const pathname = usePathname();

  // Verifica se a largura da tela é de até 600 pixels.
  // Essa informação é utilizada para adaptar os elementos a dispositivos menores.
  const mobile = width <= 600;

  return (
    // Container principal do cabeçalho.
    <View
      style={[
        styles.header,
        {
          // Ajusta o espaçamento horizontal de acordo com a largura da tela.
          paddingHorizontal:
            width <= 420 ? 6 : mobile ? 10 : width <= 900 ? 12 : 16,
        },
      ]}
    >
      {/* Organiza os links de navegação e o botão de logout na mesma linha. */}
      <View style={[styles.row, { gap: width <= 420 ? 5 : mobile ? 7 : 10 }]}>

        {/* Área que agrupa os links de navegação. */}
        <View style={[styles.navigation, { minHeight: mobile ? 42 : 48 }]}>

          {/* Percorre a lista de links e cria um item de navegação para cada um. */}
          {links.map(({ label, href }) => (
            // Link conecta o botão à rota correspondente.
            // asChild permite que o Pressable seja o elemento clicável.
            // key identifica cada item de forma única para o React.
            <Link href={href} asChild key={href}>
              <Pressable
                // Informa que o elemento possui a função de um link.
                accessibilityRole="link"

                // Define um nome acessível para leitores de tela.
                accessibilityLabel={label}

                // Informa se o link corresponde à tela atualmente aberta.
                accessibilityState={{ selected: pathname === href }}

                // Aplica os estilos do botão de navegação.
                style={styles.link}
              >
                <Text
                  style={[
                    styles.linkText,
                    {
                      // Ajusta o tamanho da fonte conforme a largura da tela.
                      // O tamanho mínimo é 16 e o máximo é 28.8 em telas maiores.
                      fontSize: mobile
                        ? 14
                        : Math.min(28.8, Math.max(16, width * 0.02)),

                      // Destaca o link da página atual com a cor vinho.
                      // Os demais links utilizam a cor padrão do texto.
                      color: pathname === href ? colors.wine : colors.ink,
                    },
                  ]}
                >
                  {/* Exibe o nome da página. */}
                  {label}
                </Text>
              </Pressable>
            </Link>
          ))}
        </View>

        {/* Botão responsável por encerrar a sessão do usuário. */}
        <Pressable
          // Informa que o elemento possui a função de botão.
          accessibilityRole="button"

          // Executa a função de logout ao ser pressionado.
          onPress={() =>
            void logout().catch((err) =>
              // Caso ocorra um erro ao sair, exibe um alerta com a mensagem.
              Alert.alert("Não foi possível sair", messageOf(err)),
            )
          }

          // Aplica os estilos do botão e ajusta suas dimensões conforme a tela.
          style={[
            styles.logout,
            {
              // Define a largura mínima do botão de acordo com o dispositivo.
              minWidth:
                width <= 420 ? 66 : mobile ? 88 : width <= 900 ? 108 : 128,

              // Ajusta a altura do botão para telas menores ou maiores.
              minHeight: mobile ? 42 : 48,

              // Ajusta o espaçamento interno horizontal.
              paddingHorizontal: mobile ? 6 : 18,
            },
          ]}
        >
          {/* Texto exibido dentro do botão de logout. */}
          <Text style={[styles.logoutText, { fontSize: mobile ? 14 : 16 }]}>
            Logout
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// Define os estilos visuais utilizados no componente.
const styles = StyleSheet.create({
  // Estilo do cabeçalho principal.
  header: {
    width: "100%",
    paddingTop: 9,
  },

  // Organiza os elementos horizontalmente e centraliza na vertical.
  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  // Estilização da área que contém os links de navegação.
  navigation: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: colors.cream,
    borderRadius: 10,
    paddingHorizontal: 5,
  },

  // Estilo individual dos links.
  link: {
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 2,
  },

  // Estilo dos textos dos links.
  linkText: {
    fontFamily: fonts.body,
    textAlign: "center",
  },

  // Estilo do botão de logout.
  logout: {
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: 9,
    backgroundColor: colors.orange,
    justifyContent: "center",
    alignItems: "center",
  },

  // Estilo do texto dentro do botão de logout.
  logoutText: {
    color: colors.white,
    fontFamily: fonts.body,
  },
});