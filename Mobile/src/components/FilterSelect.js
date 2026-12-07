// Importa o hook useState para controlar a abertura e o fechamento do menu.
import { useState } from "react";

// Importa os componentes necessários do React Native.
import {
  FlatList, // Exibe listas de opções com rolagem.
  Modal, // Cria uma janela sobreposta à tela.
  Pressable, // Cria elementos clicáveis.
  StyleSheet, // Organiza os estilos.
  Text, // Exibe textos.
  useWindowDimensions, // Obtém as dimensões da tela.
  View, // Organiza os elementos visuais.
} from "react-native";

// Importa o SafeAreaView para respeitar os limites seguros da tela.
import { SafeAreaView } from "react-native-safe-area-context";

// Importa os ícones utilizados no componente.
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

// Importa as cores, fontes e estilos gerais do projeto.
import { colors, fonts, ui } from "../theme";

// Define o componente de seleção de filtros.
export function FilterSelect({ label, value, placeholder, options, onChange }) {

  // Controla se a janela de opções está aberta ou fechada.
  const [open, setOpen] = useState(false);

  // Obtém a largura atual da tela.
  const { width } = useWindowDimensions();

  // Verifica se a tela possui largura de até 700 pixels.
  const stacked = width <= 700;

  // Função responsável por selecionar uma opção.
  function select(next) {

    // Envia a opção escolhida para o componente que utiliza o filtro.
    onChange(next);

    // Fecha a janela de opções após a seleção.
    setOpen(false);
  }

  return (
    // Agrupa o título e o campo de seleção.
    <View style={[styles.group, { flex: stacked ? undefined : 1 }]}>

      {/* Exibe o nome do filtro. */}
      <Text
        style={[
          styles.label,
          {
            // Ajusta a largura e o tamanho do título conforme a tela.
            width: stacked ? 112 : undefined,
            fontSize: stacked ? 20 : Math.max(20, Math.min(32, width * 0.025)),
          },
        ]}
      >
        {label}
      </Text>

      {/* Campo clicável que abre a lista de opções. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label + ": " + (value || placeholder)}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={[styles.select, { minHeight: stacked ? 46 : 54 }]}
      >

        {/* Exibe o valor selecionado ou o texto padrão. */}
        <Text numberOfLines={1} style={styles.value}>
          {value || placeholder}
        </Text>

        {/* Ícone que representa a navegação das opções. */}
        <MaterialCommunityIcons
          name="chevron-left"
          size={23}
          color={colors.white}
        />
      </Pressable>

      {/* Janela que apresenta as opções disponíveis para seleção. */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >

        {/* Fundo escurecido atrás da janela de opções. */}
        <View style={styles.backdrop}>

          {/* Permite fechar o menu ao clicar fora da janela. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar opções"
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
          />

          {/* Painel que contém o título e a lista de opções. */}
          <SafeAreaView
            edges={["bottom"]}
            style={styles.sheet}
            accessibilityViewIsModal
          >

            {/* Cabeçalho da janela com o nome do filtro e botão de fechar. */}
            <View style={styles.heading}>

              {/* Exibe o título do filtro selecionado. */}
              <Text style={[ui.title, { fontSize: 24 }]}>{label}</Text>

              {/* Botão para fechar a janela de opções. */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar opções"
                onPress={() => setOpen(false)}
                style={{ padding: 12 }}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={colors.wine}
                />
              </Pressable>
            </View>

            {/* Lista as opções disponíveis para o filtro. */}
            <FlatList
              // Adiciona uma opção vazia para representar todos os itens.
              data={["", ...options]}

              // Define uma identificação única para cada opção.
              keyExtractor={(item) => item || "todos"}

              // Define como cada opção será apresentada na lista.
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel={item || placeholder}
                  accessibilityState={{ checked: value === item }}

                  // Executa a seleção da opção escolhida.
                  onPress={() => select(item)}

                  // Destaca visualmente a opção atualmente selecionada.
                  style={[
                    styles.option,
                    value === item && { backgroundColor: "#f4c78b" },
                  ]}
                >

                  {/* Exibe o nome da opção ou o texto padrão. */}
                  <Text style={[ui.body, { flex: 1 }]}>
                    {item || placeholder}
                  </Text>

                  {/* Exibe um ícone de confirmação na opção selecionada. */}
                  {value === item && (
                    <MaterialCommunityIcons
                      name="check"
                      size={22}
                      color={colors.wine}
                    />
                  )}
                </Pressable>
              )}
            />
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}

// Define os estilos visuais do componente de filtros.
const styles = StyleSheet.create({

  // Organiza horizontalmente o título e o campo de seleção.
  group: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    minWidth: 0,
  },

  // Estilo do nome do filtro.
  label: {
    fontFamily: fonts.question,
    color: colors.white,
    fontWeight: "700",
  },

  // Estilo do campo clicável de seleção.
  select: {
    flex: 1,
    minWidth: 0,
    borderRadius: 24,
    backgroundColor: colors.rose,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 18,
    paddingRight: 10,
    gap: 8,
  },

  // Estilo do texto exibido dentro do campo.
  value: {
    flex: 1,
    color: colors.white,
    fontFamily: fonts.question,
    fontSize: 15,
    fontWeight: "700",
  },

  // Estilo do fundo escurecido atrás da janela.
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(20, 5, 8, 0.5)",
    justifyContent: "center",
    padding: 20,
  },

  // Estilo do painel que contém as opções.
  sheet: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "80%",
    alignSelf: "center",
    backgroundColor: colors.cream,
    borderRadius: 14,
    padding: 16,
  },

  // Organiza o título e o botão de fechar.
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  // Estilo individual de cada opção da lista.
  option: {
    padding: 16,
    borderRadius: 8,
    minHeight: 48,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
});