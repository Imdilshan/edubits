export function questionLimit(question) {
  return question.timeLimitSeconds > 0 ? question.timeLimitSeconds : 30;
}

export function timeLabel(questions) {
  const limits = questions.map(questionLimit);
  const min = Math.min(...limits);
  const max = Math.max(...limits);
  return (min === max ? min : min + "–" + max) + "s";
}

export function toggleChoice(choices, index, multi) {
  if (choices.includes(index)) return choices.filter(choice => choice !== index);
  return multi ? [...choices, index] : [index];
}

export function recordChoice(question, choices, secondsLeft) {
  const timedOut = secondsLeft <= 0;
  return {
    questionId: question._id,
    selectedOptions: timedOut ? [] : choices,
    timedOut,
    timeTakenSeconds: questionLimit(question) - Math.max(0, secondsLeft),
  };
}
