// Importa os hooks para controlar estados e executar efeitos.
import { useEffect, useState } from "react";

// Importa os componentes necessários do React Native.
import {
  ActivityIndicator, // Exibe um indicador de carregamento.
  ScrollView, // Permite rolar o conteúdo da tela.
  Pressable, // Cria elementos clicáveis.
  RefreshControl, // Permite atualizar a tela puxando para baixo.
  StyleSheet, // Organiza os estilos.
  Text, // Exibe textos.
  useWindowDimensions, // Obtém as dimensões da tela.
  View, // Organiza os elementos visuais.
} from "react-native";

// Importa o contexto de autenticação para acessar o token e tratar erros.
import { useAuth } from "../context/AuthContext";

// Importa as funções responsáveis pelas requisições à API e mensagens de erro.
import { messageOf, request } from "../services/api";

// Importa as cores e os estilos gerais do aplicativo.
import { colors, ui } from "../theme";

// Importa os componentes de filtros, cartões de questões e cabeçalho.
import { FilterSelect } from "./FilterSelect";
import { QuestionCard } from "./QuestionCard";
import { SiteHero } from "./SiteHero";

// Define os valores iniciais dos filtros.
const emptyFilters = {
  nomet: "",
  instituicao: "",
  nomed: "",
};

// Define as listas inicialmente vazias das opções de filtros.
const emptyOptions = {
  temas: [],
  bancas: [],
  dificuldades: [],
};

// Define a tela responsável por exibir as questões de cada área.
export function QuestionsScreen({ area }) {

  // Obtém o token de autenticação e a função para tratar erros.
  const { token, handleError } = useAuth();

  // Armazena os filtros selecionados pelo usuário.
  const [filters, setFilters] = useState(emptyFilters);

  // Armazena as opções disponíveis em cada filtro.
  const [options, setOptions] = useState(emptyOptions);

  // Armazena as questões retornadas pela API e possíveis erros.
  const [result, setResult] = useState({
    key: "",
    questions: [],
    error: "",
  });

  // Controla quais respostas das questões estão abertas.
  const [answers, setAnswers] = useState({});

  // Armazena possíveis erros ao carregar as opções dos filtros.
  const [filterError, setFilterError] = useState("");

  // Controla as atualizações e novas tentativas de carregamento.
  const [reload, setReload] = useState(0);

  // Obtém a largura atual da tela.
  const { width } = useWindowDimensions();

  // Verifica se a tela possui largura de até 700 pixels.
  const stacked = width <= 700;

  // Cria os parâmetros da consulta, identificando a área das questões.
  const query = new URLSearchParams({ nomea: area });

  // Percorre os filtros e adiciona à consulta somente os que possuem valores.
  Object.entries(filters).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });

  // Converte os parâmetros da consulta em uma string para a URL.
  const queryString = query.toString();

  // Cria uma identificação da requisição considerando filtros,
  // atualizações e token de autenticação.
  const requestKey = JSON.stringify([queryString, reload, token]);

  // Verifica se os resultados correspondem à consulta atual.
  const loading = result.key !== requestKey;

  // Disponibiliza as questões somente quando o carregamento termina.
  const questions = loading ? [] : result.questions;

  // Disponibiliza a mensagem de erro somente quando o carregamento termina.
  const error = loading ? "" : result.error;

  // Executa a requisição para buscar as opções disponíveis dos filtros.
  useEffect(() => {

    // Impede a requisição caso o usuário não esteja autenticado.
    if (!token) return;

    // Cria um controlador para permitir cancelar a requisição.
    const controller = new AbortController();

    // Solicita à API as opções de temas, bancas e dificuldades.
    request(`/api/questoes/filtros?nomea=${encodeURIComponent(area)}`, {
      token,
      signal: controller.signal,
    })

      // Processa os dados recebidos da API.
      .then((data) => {

        // Verifica se a API retornou listas válidas para os filtros.
        if (
          !Array.isArray(data.temas) ||
          !Array.isArray(data.bancas) ||
          !Array.isArray(data.dificuldades)
        )
          throw new Error("Não foi possível carregar as opções de filtro.");

        // Atualiza as opções somente se a requisição não foi cancelada.
        if (!controller.signal.aborted) {
          setOptions(data);
          setFilterError("");
        }
      })

      // Trata possíveis erros durante o carregamento dos filtros.
      .catch((err) => {
        if (!controller.signal.aborted) {
          setFilterError(messageOf(err));
          handleError(err);
        }
      });

    // Cancela a requisição caso o componente seja desmontado
    // ou suas dependências sejam alteradas.
    return () => controller.abort();

  // Executa novamente quando a área, o token ou a atualização mudarem.
  }, [area, token, reload, handleError]);

  // Executa a requisição responsável por buscar as questões.
  useEffect(() => {

    // Impede a busca caso o usuário não esteja autenticado.
    if (!token) return;

    // Cria um controlador para cancelar a requisição quando necessário.
    const controller = new AbortController();

    // Solicita à API as questões de acordo com os filtros selecionados.
    request(`/api/questoes?${queryString}`, {
      token,
      signal: controller.signal,
    })

      // Processa os dados recebidos da API.
      .then((data) => {

        // Verifica se a resposta recebida é uma lista de questões.
        if (!Array.isArray(data))
          throw new Error("A API não retornou uma lista de questões.");

        // Atualiza os resultados caso a requisição não tenha sido cancelada.
        if (!controller.signal.aborted)
          setResult({ key: requestKey, questions: data, error: "" });
      })

      // Trata possíveis erros durante a busca das questões.
      .catch((err) => {
        if (!controller.signal.aborted) {

          // Armazena a mensagem de erro e mantém a lista vazia.
          setResult({ key: requestKey, questions: [], error: messageOf(err) });

          // Encaminha o erro para o tratamento de autenticação.
          handleError(err);
        }
      });

    // Cancela a requisição anterior quando necessário.
    return () => controller.abort();

  // Executa novamente quando os filtros ou os dados de autenticação mudarem.
  }, [queryString, requestKey, token, handleError]);

  // Função responsável por atualizar um filtro específico.
  function change(key, value) {

    // Atualiza o filtro escolhido sem modificar os demais.
    setFilters((previous) => ({ ...previous, [key]: value }));
  }

  return (
    // Área principal com rolagem e opção de atualização por gesto.
    <ScrollView
      style={ui.page}
      contentContainerStyle={{ paddingBottom: 16 }}

      // Configura a atualização da página ao puxar o conteúdo para baixo.
      refreshControl={
        <RefreshControl
          refreshing={loading}

          // Incrementa o estado de atualização e realiza novas requisições.
          onRefresh={() => setReload((value) => value + 1)}

          tintColor={colors.wine}
          colors={[colors.wine]}
        />
      }
    >

      <View>

        {/* Exibe o cabeçalho com o nome da área atual. */}
        <SiteHero title={area} />

        {/* Seção que organiza os três filtros disponíveis. */}
        <View
          style={[
            styles.filters,
            {
              // Organiza os filtros em coluna ou linha conforme a tela.
              flexDirection: stacked ? "column" : "row",

              // Ajusta o alinhamento dos filtros.
              alignItems: stacked ? "stretch" : "center",

              // Define o espaçamento entre os filtros.
              gap: stacked ? 12 : 32,

              // Ajusta as margens externas.
              marginHorizontal: stacked ? 12 : 24,
              marginBottom: stacked ? 20 : 62,

              // Ajusta os espaçamentos internos.
              paddingVertical: stacked ? 12 : 4,
              paddingHorizontal: stacked ? 12 : 16,
            },
          ]}
        >

          {/* Filtro responsável por selecionar a matéria ou tema. */}
          <FilterSelect
            label="Matéria"
            placeholder="Todos os Temas"
            value={filters.nomet}
            options={options.temas}

            // Atualiza o filtro de matéria quando uma opção é selecionada.
            onChange={(value) => change("nomet", value)}
          />

          {/* Filtro responsável por selecionar a banca examinadora. */}
          <FilterSelect
            label="Banca"
            placeholder="Todas as Bancas"
            value={filters.instituicao}
            options={options.bancas}

            // Atualiza o filtro de instituição.
            onChange={(value) => change("instituicao", value)}
          />

          {/* Filtro responsável por selecionar o nível de dificuldade. */}
          <FilterSelect
            label="Dificuldade"
            placeholder="Todas as Dificuldades"
            value={filters.nomed}
            options={options.dificuldades}

            // Atualiza o filtro de dificuldade.
            onChange={(value) => change("nomed", value)}
          />
        </View>

        {/* Verifica se ocorreu algum erro ao carregar os filtros. */}
        {filterError ? (
          <View style={styles.notice}>

            {/* Exibe a mensagem de erro. */}
            <Text style={ui.error} accessibilityRole="alert">
              {filterError}
            </Text>

            {/* Botão para tentar carregar os filtros novamente. */}
            <Pressable
              accessibilityRole="button"
              style={ui.secondary}
              onPress={() => setReload((value) => value + 1)}
            >
              <Text style={ui.secondaryText}>Recarregar filtros</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Área responsável por exibir os cartões das questões. */}
      <View style={{ gap: 12 }}>

        {/* Percorre a lista de questões e cria um cartão para cada uma. */}
        {questions.map((item) => (
          <QuestionCard
            key={item.idq}
            question={item}

            // Verifica se a resposta da questão está aberta.
            revealed={!!answers[item.idq]}

            // Alterna entre mostrar e ocultar a resposta selecionada.
            onToggle={() =>
              setAnswers((previous) => ({
                ...previous,
                [item.idq]: !previous[item.idq],
              }))
            }
          />
        ))}
      </View>

      {/* Verifica se nenhuma questão foi encontrada. */}
      {questions.length === 0 &&
        (loading ? (

          // Exibe um indicador enquanto as questões estão sendo carregadas.
          <View style={styles.notice}>
            <ActivityIndicator color={colors.wine} />
            <Text style={ui.body}>Carregando questões...</Text>
          </View>

        ) : error ? (

          // Exibe uma mensagem caso ocorra um erro na busca.
          <View style={styles.notice}>
            <Text style={ui.error} accessibilityRole="alert">
              {error}
            </Text>

            {/* Botão para realizar uma nova tentativa de busca. */}
            <Pressable
              accessibilityRole="button"
              style={ui.button}
              onPress={() => setReload((value) => value + 1)}
            >
              <Text style={ui.buttonText}>Tentar novamente</Text>
            </Pressable>
          </View>

        ) : (

          // Informa quando não existem questões para os filtros selecionados.
          <View style={styles.notice}>
            <Text style={ui.body}>
              Nenhuma questão encontrada para esses filtros.
            </Text>
          </View>
        ))}
    </ScrollView>
  );
}

// Define os estilos visuais da tela de questões.
const styles = StyleSheet.create({

  // Estilo da área que agrupa os filtros.
  filters: {
    minHeight: 62,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: colors.wine,
  },

  // Estilo das mensagens de carregamento, erro e ausência de questões.
  notice: {
    marginHorizontal: 12,
    paddingVertical: 16,
    gap: 12,
  },
});