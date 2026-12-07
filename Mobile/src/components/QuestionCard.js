import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { colors, fonts } from "../theme";
import { imageUrl } from "../services/api";
function QuestionImage({ path }) {
  const [ratio, setRatio] = useState(1.4);
  const [failed, setFailed] = useState(false);
  const uri = imageUrl(path);
  useEffect(() => {
    let active = true;
    // getSize funciona em Android, iOS e web sem depender do evento onLoad.
    Image.getSize(
      uri,
      (width, height) => {
        if (active && width > 0 && height > 0) setRatio(width / height);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [uri]);
  if (failed)
    return (
      <Text style={styles.imageError}>
        Não foi possível carregar a imagem desta questão.
      </Text>
    );
  return (
    <Image
      source={{ uri }}
      style={{
        width: "100%",
        maxWidth: 760,
        alignSelf: "center",
        aspectRatio: ratio,
        marginVertical: 16,
      }}
      resizeMode="contain"
      accessibilityLabel="Imagem do enunciado"
      onError={() => setFailed(true)}
    />
  );
}
export function QuestionCard({ question: q, revealed, onToggle }) {
  const { width } = useWindowDimensions();
  const alternatives = [q.alt_a, q.alt_b, q.alt_c, q.alt_d, q.alt_e].filter(
    (text) => text?.trim(),
  );
  const bodyStyle = [
    styles.body,
    { fontSize: width <= 480 ? 14 : 15, lineHeight: width <= 480 ? 20 : 22 },
  ];
  async function openMaterial() {
    const url = q.material?.trim();
    if (!/^https?:\/\//i.test(url)) {
      Alert.alert("Material de apoio", q.material);
      return;
    }
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        "Material de apoio",
        "Não foi possível abrir o link. Tente novamente.",
      );
    }
  }
  return (
    <View
      style={[
        styles.question,
        {
          paddingVertical: width <= 480 ? 16 : 22,
          paddingHorizontal: width <= 480 ? 14 : 20,
        },
      ]}
      testID={"questao-" + q.idq}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          (revealed
            ? "Ocultar resposta da questão "
            : "Ver resposta da questão ") + q.idq
        }
        accessibilityState={{ expanded: revealed }}
        onPress={onToggle}
        style={styles.summary}
      >
        <Text style={[bodyStyle, { marginBottom: 16 }]}>{q.enunciado}</Text>
        {q.imagem?.trim() ? (
          <QuestionImage key={q.imagem} path={q.imagem} />
        ) : null}
        {alternatives.map((text, index) => (
          <Text key={index} style={[bodyStyle, { marginVertical: 4 }]}>
            {text}
          </Text>
        ))}
        <MaterialCommunityIcons
          name={revealed ? "chevron-down" : "chevron-left"}
          size={23}
          color={colors.white}
          style={styles.expand}
        />
      </Pressable>
      {revealed && (
        <View style={styles.answer}>
          <Text selectable style={bodyStyle}>
            <Text style={styles.bold}>Resposta: </Text>
            {q.resposta}
          </Text>
          <Text selectable style={[bodyStyle, { marginTop: 12 }]}>
            <Text style={styles.bold}>Comentário: </Text>
            {q.comentario}
          </Text>
          {q.material?.trim() ? (
            <View style={{ marginTop: 12, gap: 4 }}>
              <Text style={[bodyStyle, styles.bold]}>Material de apoio:</Text>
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
const styles = StyleSheet.create({
  question: { backgroundColor: colors.wine, marginHorizontal: 12 },
  summary: { paddingBottom: 24 },
  body: { color: colors.white, fontFamily: fonts.question },
  bold: { fontWeight: "700" },
  expand: { position: "absolute", right: 0, bottom: 0 },
  answer: {
    marginTop: 12,
    paddingTop: 14,
    borderTopWidth: 2,
    borderTopColor: "rgba(255, 255, 255, 0.65)",
  },
  imageError: {
    fontFamily: fonts.question,
    color: colors.cream,
    fontSize: 14,
    lineHeight: 20,
    paddingVertical: 12,
  },
});
