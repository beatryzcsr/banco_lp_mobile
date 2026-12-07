import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { messageOf, request } from "../services/api";
import { colors, ui } from "../theme";
import { FilterSelect } from "./FilterSelect";
import { QuestionCard } from "./QuestionCard";
import { SiteHero } from "./SiteHero";
const emptyFilters = { nomet: "", instituicao: "", nomed: "" };
const emptyOptions = { temas: [], bancas: [], dificuldades: [] };
export function QuestionsScreen({ area }) {
  const { token, handleError } = useAuth();
  const [filters, setFilters] = useState(emptyFilters);
  const [options, setOptions] = useState(emptyOptions);
  const [result, setResult] = useState({ key: "", questions: [], error: "" });
  const [answers, setAnswers] = useState({});
  const [filterError, setFilterError] = useState("");
  const [reload, setReload] = useState(0);
  const { width } = useWindowDimensions();
  const stacked = width <= 700;
  const query = new URLSearchParams({ nomea: area });
  Object.entries(filters).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const queryString = query.toString();
  const requestKey = JSON.stringify([queryString, reload, token]);
  const loading = result.key !== requestKey;
  const questions = loading ? [] : result.questions;
  const error = loading ? "" : result.error;
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    request(`/api/questoes/filtros?nomea=${encodeURIComponent(area)}`, {
      token,
      signal: controller.signal,
    })
      .then((data) => {
        if (
          !Array.isArray(data.temas) ||
          !Array.isArray(data.bancas) ||
          !Array.isArray(data.dificuldades)
        )
          throw new Error("Não foi possível carregar as opções de filtro.");
        if (!controller.signal.aborted) {
          setOptions(data);
          setFilterError("");
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setFilterError(messageOf(err));
          handleError(err);
        }
      });
    return () => controller.abort();
  }, [area, token, reload, handleError]);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    request(`/api/questoes?${queryString}`, {
      token,
      signal: controller.signal,
    })
      .then((data) => {
        if (!Array.isArray(data))
          throw new Error("A API não retornou uma lista de questões.");
        if (!controller.signal.aborted)
          setResult({ key: requestKey, questions: data, error: "" });
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, questions: [], error: messageOf(err) });
          handleError(err);
        }
      });
    return () => controller.abort();
  }, [queryString, requestKey, token, handleError]);
  function change(key, value) {
    setFilters((previous) => ({ ...previous, [key]: value }));
  }
  return (
    <ScrollView
      style={ui.page}
      contentContainerStyle={{ paddingBottom: 16 }}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={() => setReload((value) => value + 1)}
          tintColor={colors.wine}
          colors={[colors.wine]}
        />
      }
    >
      <View>
        <SiteHero title={area} />
        <View
          style={[
            styles.filters,
            {
              flexDirection: stacked ? "column" : "row",
              alignItems: stacked ? "stretch" : "center",
              gap: stacked ? 12 : 32,
              marginHorizontal: stacked ? 12 : 24,
              marginBottom: stacked ? 20 : 62,
              paddingVertical: stacked ? 12 : 4,
              paddingHorizontal: stacked ? 12 : 16,
            },
          ]}
        >
          <FilterSelect
            label="Matéria"
            placeholder="Todos os Temas"
            value={filters.nomet}
            options={options.temas}
            onChange={(value) => change("nomet", value)}
          />
          <FilterSelect
            label="Banca"
            placeholder="Todas as Bancas"
            value={filters.instituicao}
            options={options.bancas}
            onChange={(value) => change("instituicao", value)}
          />
          <FilterSelect
            label="Dificuldade"
            placeholder="Todas as Dificuldades"
            value={filters.nomed}
            options={options.dificuldades}
            onChange={(value) => change("nomed", value)}
          />
        </View>
        {filterError ? (
          <View style={styles.notice}>
            <Text style={ui.error} accessibilityRole="alert">
              {filterError}
            </Text>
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
      <View style={{ gap: 12 }}>
        {questions.map((item) => (
          <QuestionCard
            key={item.idq}
            question={item}
            revealed={!!answers[item.idq]}
            onToggle={() =>
              setAnswers((previous) => ({
                ...previous,
                [item.idq]: !previous[item.idq],
              }))
            }
          />
        ))}
      </View>
      {questions.length === 0 &&
        (loading ? (
          <View style={styles.notice}>
            <ActivityIndicator color={colors.wine} />
            <Text style={ui.body}>Carregando questões...</Text>
          </View>
        ) : error ? (
          <View style={styles.notice}>
            <Text style={ui.error} accessibilityRole="alert">
              {error}
            </Text>
            <Pressable
              accessibilityRole="button"
              style={ui.button}
              onPress={() => setReload((value) => value + 1)}
            >
              <Text style={ui.buttonText}>Tentar novamente</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.notice}>
            <Text style={ui.body}>
              Nenhuma questão encontrada para esses filtros.
            </Text>
          </View>
        ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  filters: {
    minHeight: 62,
    marginTop: 18,
    borderRadius: 14,
    backgroundColor: colors.wine,
  },
  notice: { marginHorizontal: 12, paddingVertical: 16, gap: 12 },
});
