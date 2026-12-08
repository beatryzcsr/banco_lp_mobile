
// Importa a função responsável por organizar as opções de filtros
// a partir da lista de questões.
import { getQuestionFilterOptions } from "../src/services/questionFilters";

// Agrupa os testes relacionados às opções de filtragem das questões.
describe("question filter options", () => {

  // TESTE 1: Verifica se a função identifica valores diferentes,
  // remove informações repetidas e ignora valores vazios.
  test("extracts distinct non-empty values from the question list", () => {

    // Executa a função passando uma lista de questões.
    expect(
      getQuestionFilterOptions(
        [
          // Primeira questão: possui informações completas.
          {
            nomea: "Gramática",          // Área da questão.
            nomet: "Análise Sintática",   // Tema da questão.
            instituicao: "ENEM",          // Instituição ou banca.
            nomed: "Média",               // Nível de dificuldade.
          },

          // Segunda questão: possui as mesmas informações da primeira.
          // Serve para verificar se os filtros evitam valores duplicados.
          {
            nomea: "Gramática",
            nomet: "Análise Sintática",
            instituicao: "ENEM",
            nomed: "Média",
          },

          // Terceira questão: apresenta informações diferentes.
          {
            nomea: "Literatura",
            nomet: "Romantismo",
            instituicao: "CESPE",
            nomed: "Difícil",
          },

          // Quarta questão: possui alguns campos vazios.
          {
            nomea: "Gramática",
            nomet: "Romantismo",
            instituicao: "",
            nomed: null,
          },
        ],

        // Informa que o filtro está considerando a área Gramática.
        "Gramática",
      ),
    )

    // Verifica se o resultado corresponde exatamente ao esperado.
    .toEqual({

      // Lista de temas disponíveis, sem repetições.
      // "Análise Sintática" e "Romantismo" aparecem apenas uma vez.
      temas: ["Análise Sintática", "Romantismo"],

      // Lista de bancas disponíveis.
      // A instituição vazia é ignorada.
      bancas: ["ENEM"],

      // Lista de dificuldades disponíveis.
      // O valor null é ignorado.
      dificuldades: ["Média"],
    });
  });
});
