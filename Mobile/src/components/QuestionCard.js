// Importa os hooks para controlar estados e executar efeitos.
import { useEffect, useState } from "react";

// Importa os componentes e recursos necessários do React Native.
import {
  Alert, // Exibe mensagens de alerta.
  Image, // Exibe imagens.
  Linking, // Permite abrir links externos.
  Pressable, // Cria elementos clicáveis.
  StyleSheet, // Organiza os estilos.
  Text, // Exibe textos.
  useWindowDimensions, // Obtém as dimensões da tela.
  View, // Organiza os elementos visuais.
} from "react-native";

// Importa os ícones utilizados no componente.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

// Importa as cores e fontes utilizadas no projeto.
import { colors, fonts } from "../theme";

// Importa a função responsável por gerar o endereço das imagens.
import { imageUrl } from "../services/api";

// Componente responsável por carregar e exibir as imagens das questões.
function QuestionImage({ path }) {

  // Armazena a proporção da imagem, inicialmente definida como 1.4.
  const [ratio, setRatio] = useState(1.4);

  // Controla se ocorreu uma falha ao carregar a imagem.
  const [failed, setFailed] = useState(false);

  // Converte o caminho recebido em um endereço acessível da imagem.
  const uri = imageUrl(path);

  // Executa a verificação das dimensões da imagem sempre que o endereço muda.
  useEffect(() => {

    // Controla se o componente ainda está ativo.
    let active = true;

    // Obtém a largura e a altura da imagem para calcular sua proporção.
    // Funciona em Android, iOS e web sem depender do evento onLoad.
    Image.getSize(
      uri,
      (width, height) => {

        // Atualiza a proporção somente se o componente estiver ativo
        // e as dimensões forem válidas.
        if (active && width > 0 && height > 0) setRatio(width / height);
      },
      () => {}, // Não executa nenhuma ação caso ocorra uma falha na verificação.
    );

    // Desativa a atualização quando o componente é desmontado.
    return () => {
      active = false;
    };
  }, [uri]);

  // Verifica se ocorreu algum erro ao carregar a imagem.
  if (failed)
    return (
      // Exibe uma mensagem caso a imagem não possa ser carregada.
      <Text style={styles.imageError}>
        Não foi possível carregar a imagem desta questão.
      </Text>
    );

  return (
    // Exibe a imagem da questão.
    <Image
      source={{ uri }}
      style={{
        width: "100%",
        maxWidth: 760,
        alignSelf: "center",

        // Mantém a proporção original da imagem.
        aspectRatio: ratio,

        marginVertical: 16,
      }}
      resizeMode="contain"
      accessibilityLabel="Imagem do enunciado"

      // Atualiza o estado caso ocorra uma falha no carregamento.
      onError={() => setFailed(true)}
    />
  );
}

// Componente responsável por apresentar cada questão e sua resposta.
export function QuestionCard({ question: q, revealed, onToggle }) {

  // Obtém a largura atual da tela.
  const { width } = useWindowDimensions();

  // Organiza as alternativas da questão e remove as que estão vazias.
  const alternatives = [q.alt_a, q.alt_b, q.alt_c, q.alt_d, q.alt_e].filter(
    (text) => text?.trim(),
  );

  // Define o tamanho da fonte e o espaçamento das linhas
  // de acordo com a largura da tela.
  const bodyStyle = [
    styles.body,
    { fontSize: width <= 480 ? 14 : 15, lineHeight: width <= 480 ? 20 : 22 },
  ];

  // Função assíncrona responsável por abrir o material de apoio.
  async function openMaterial() {

    // Obtém o endereço do material e remove espaços desnecessários.
    const url = q.material?.trim();

    // Verifica se o conteúdo informado é um link HTTP ou HTTPS.
    if (!/^https?:\/\//i.test(url)) {

      // Caso não seja um link válido, exibe o conteúdo em um alerta.
      Alert.alert("Material de apoio", q.material);
      return;
    }

    try {
      // Abre o link no navegador ou aplicativo correspondente.
      await Linking.openURL(url);
    } catch {

      // Exibe um alerta caso não seja possível abrir o endereço.
      Alert.alert(
        "Material de apoio",
        "Não foi possível abrir o link. Tente novamente.",
      );
    }
  }

  return (
    // Cartão principal que contém o enunciado e a resposta da questão.
    <View
      style={[
        styles.question,
        {
          // Ajusta os espaçamentos internos conforme o tamanho da tela.
          paddingVertical: width <= 480 ? 16 : 22,
          paddingHorizontal: width <= 480 ? 14 : 20,
        },
      ]}

      // Identificador único utilizado para localizar a questão nos testes.
      testID={"questao-" + q.idq}
    >

      {/* Área clicável que apresenta o enunciado e as alternativas. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          (revealed
            ? "Ocultar resposta da questão "
            : "Ver resposta da questão ") + q.idq
        }
        accessibilityState={{ expanded: revealed }}

        // Executa a função responsável por mostrar ou ocultar a resposta.
        onPress={onToggle}
        style={styles.summary}
      >

        {/* Exibe o enunciado da questão. */}
        <Text style={[bodyStyle, { marginBottom: 16 }]}>{q.enunciado}</Text>

        {/* Verifica se a questão possui uma imagem antes de exibi-la. */}
        {q.imagem?.trim() ? (
          <QuestionImage key={q.imagem} path={q.imagem} />
        ) : null}

        {/* Percorre e exibe todas as alternativas disponíveis. */}
        {alternatives.map((text, index) => (
          <Text key={index} style={[bodyStyle, { marginVertical: 4 }]}>
            {text}
          </Text>
        ))}

        {/* Ícone que indica se a resposta está aberta ou fechada. */}
        <MaterialCommunityIcons
          name={revealed ? "chevron-down" : "chevron-left"}
          size={23}
          color={colors.white}
          style={styles.expand}
        />
      </Pressable>

      {/* Exibe a resposta e o comentário somente quando a questão é expandida. */}
      {revealed && (
        <View style={styles.answer}>

          {/* Apresenta a resposta correta da questão. */}
          <Text selectable style={bodyStyle}>
            <Text style={styles.bold}>Resposta: </Text>
            {q.resposta}
          </Text>

          {/* Apresenta a explicação ou comentário sobre a resposta. */}
          <Text selectable style={[bodyStyle, { marginTop: 12 }]}>
            <Text style={styles.bold}>Comentário: </Text>
            {q.comentario}
          </Text>

          {/* Verifica se existe algum material de apoio cadastrado. */}
          {q.material?.trim() ? (
            <View style={{ marginTop: 12, gap: 4 }}>

              {/* Identifica a seção de material de apoio. */}
              <Text style={[bodyStyle, styles.bold]}>Material de apoio:</Text>

              {/* Cria um link clicável para acessar o material. */}
              <Pressable
                accessibilityRole="link"
                onPress={() => void openMaterial()}
              >
                <Text style={[bodyStyle, { textDecorationLine: "underline" }]}>
                  {q.material}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

// Define os estilos visuais dos cartões de questões.
const styles = StyleSheet.create({

  // Estilo do cartão principal da questão.
  question: {
    backgroundColor: colors.wine,
    marginHorizontal: 12,
  },

  // Espaçamento interno da área do enunciado.
  summary: {
    paddingBottom: 24,
  },

  // Estilo dos textos apresentados no cartão.
  body: {
    color: colors.white,
    fontFamily: fonts.question,
  },

  // Destaca os textos que precisam aparecer em negrito.
  bold: {
    fontWeight: "700",
  },

  // Posiciona o ícone de expansão no canto inferior direito.
  expand: {
    position: "absolute",
    right: 0,
    bottom: 0,
  },

  // Estilo da área que apresenta a resposta e o comentário.
  answer: {
    marginTop: 12,
    paddingTop: 14,
    borderTopWidth: 2,
    borderTopColor: "rgba(255, 255, 255, 0.65)",
  },

  // Estilo da mensagem exibida quando uma imagem não carrega.
  imageError: {
    fontFamily: fonts.question,
    color: colors.cream,
    fontSize: 14,
    lineHeight: 20,
    paddingVertical: 12,
  },
});