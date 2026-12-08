function uniqueValues(questions, field) {
  return [
    ...new Set(
      questions
        .map((question) => question[field])
        .filter((value) => typeof value === "string" && value.trim()),
    ),
  ];
}

export function getQuestionFilterOptions(questions, area) {
  const areaQuestions = questions.filter((question) => question.nomea === area);

  return {
    temas: uniqueValues(areaQuestions, "nomet"),
    bancas: uniqueValues(areaQuestions, "instituicao"),
    dificuldades: uniqueValues(areaQuestions, "nomed"),
  };
}
