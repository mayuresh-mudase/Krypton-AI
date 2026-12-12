import type {
  AssessmentUserAnswer,
  QuestionEvaluationResult,
  StudioAssessmentQuestion,
} from "@/types";

export function evaluateObjectiveQuestion(
  question: StudioAssessmentQuestion,
  answer: AssessmentUserAnswer | undefined
): QuestionEvaluationResult {
  if (question.type === "single_choice") {
    const selected =
      answer?.type === "single_choice" ? answer.selectedIndex : null;
    const expectedIdx = question.correctIndices?.[0] ?? 0;
    const isCorrect = selected === expectedIdx;
    const expectedText =
      question.options?.[expectedIdx] ?? `Option ${expectedIdx + 1}`;

    return {
      questionId: question.id,
      type: question.type,
      earnedPoints: isCorrect ? 1 : 0,
      maxPoints: 1,
      isCorrect,
      feedback: isCorrect
        ? `Correct! ${question.explanation}`
        : `Incorrect. ${question.explanation}`,
      expectedDisplay: expectedText,
      evaluationEngine: "deterministic-rubric",
    };
  }

  if (question.type === "multiple_select") {
    const selected =
      answer?.type === "multiple_select" ? answer.selectedIndices : [];
    const correctSet = new Set(question.correctIndices ?? []);
    const totalCorrect = Math.max(1, correctSet.size);

    let hits = 0;
    let wrong = 0;
    for (const idx of selected) {
      if (correctSet.has(idx)) hits += 1;
      else wrong += 1;
    }

    const rawRatio = Math.max(0, (hits - wrong) / totalCorrect);
    const earnedPoints = Number(rawRatio.toFixed(2));
    const isCorrect = hits === totalCorrect && wrong === 0;

    const expectedDisplay = (question.correctIndices ?? [])
      .map((i) => question.options?.[i] ?? `Option ${i + 1}`)
      .join(" | ");

    return {
      questionId: question.id,
      type: question.type,
      earnedPoints,
      maxPoints: 1,
      isCorrect,
      feedback: isCorrect
        ? `All correct choices selected! ${question.explanation}`
        : `Matched ${hits}/${totalCorrect} correct option(s) with ${wrong} incorrect selection(s). ${question.explanation}`,
      expectedDisplay,
      evaluationEngine: "deterministic-rubric",
    };
  }

  // true_false
  const selectedBool =
    answer?.type === "true_false" ? answer.selectedBoolean : null;
  const expectedBool = Boolean(question.correctBoolean);
  const isCorrect = selectedBool === expectedBool;

  return {
    questionId: question.id,
    type: question.type,
    earnedPoints: isCorrect ? 1 : 0,
    maxPoints: 1,
    isCorrect,
    feedback: isCorrect
      ? `Correct (${expectedBool ? "True" : "False"})! ${question.explanation}`
      : `Incorrect — expected ${expectedBool ? "True" : "False"}. ${question.explanation}`,
    expectedDisplay: expectedBool ? "True" : "False",
    evaluationEngine: "deterministic-rubric",
  };
}

export function evaluateShortAnswerDeterministic(
  question: StudioAssessmentQuestion,
  text: string
): QuestionEvaluationResult {
  const cleaned = text.trim();
  const keyPoints = question.expectedKeyPoints ?? [];
  const lower = cleaned.toLowerCase();

  if (cleaned.length < 15) {
    return {
      questionId: question.id,
      type: "short_answer",
      earnedPoints: 0,
      maxPoints: 1,
      isCorrect: false,
      feedback:
        "Answer is too brief to evaluate technical reasoning. Include concrete mechanisms, checks, or trade-offs.",
      expectedDisplay: question.explanation,
      evaluationEngine: "deterministic-rubric",
    };
  }

  const matchedKeys = keyPoints.filter((kp) => lower.includes(kp.toLowerCase()));
  const ratio =
    keyPoints.length > 0
      ? Math.min(1, matchedKeys.length / Math.min(3, keyPoints.length))
      : cleaned.length >= 40
      ? 0.8
      : 0.5;

  const earnedPoints = Number(ratio.toFixed(2));
  const isCorrect = earnedPoints >= 0.7;

  return {
    questionId: question.id,
    type: "short_answer",
    earnedPoints,
    maxPoints: 1,
    isCorrect,
    feedback: isCorrect
      ? `Strong short answer covering key concepts (${matchedKeys.join(", ") || "clear reasoning"}). ${question.explanation}`
      : `Partially addressed (${matchedKeys.length} key concept(s) matched). Criteria: ${
          question.evaluationCriteria || question.explanation
        }`,
    expectedDisplay: question.explanation,
    evaluationEngine: "deterministic-rubric",
  };
}

export function computeOverallAttemptScore(
  results: QuestionEvaluationResult[]
): {
  earnedPoints: number;
  totalPoints: number;
  scorePercent: number;
} {
  const totalPoints = results.reduce((sum, r) => sum + r.maxPoints, 0);
  const earnedPoints = Number(
    results.reduce((sum, r) => sum + r.earnedPoints, 0).toFixed(2)
  );
  const scorePercent =
    totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  return { earnedPoints, totalPoints, scorePercent };
}
