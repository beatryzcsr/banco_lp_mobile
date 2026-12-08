import { getQuestionFilterOptions } from "../src/services/questionFilters";

describe("question filter options", () => {
  test("extracts distinct non-empty values from the question list", () => {
    expect(
      getQuestionFilterOptions(
        [
          {
            nomea: "Gramática",
            nomet: "Análise Sintática",
            instituicao: "ENEM",
            nomed: "Média",
          },
          {
            nomea: "Gramática",
            nomet: "Análise Sintática",
            instituicao: "ENEM",
            nomed: "Média",
          },
          {
            nomea: "Literatura",
            nomet: "Romantismo",
            instituicao: "CESPE",
            nomed: "Difícil",
          },
          {
            nomea: "Gramática",
            nomet: "Romantismo",
            instituicao: "",
            nomed: null,
          },
        ],
        "Gramática",
      ),
    ).toEqual({
      temas: ["Análise Sintática", "Romantismo"],
      bancas: ["ENEM"],
      dificuldades: ["Média"],
    });
  });
});
