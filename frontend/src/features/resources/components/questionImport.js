export function prepareQuestions(items, topicId) {
  if (!topicId) throw new Error("Select a quiz topic.");
  if (!Array.isArray(items) || !items.length) throw new Error("Choose a non-empty JSON array of questions.");
  return items.map((item, index) => {
    const { text, options, correctAnswer, difficulty, explanation, tags, timeLimitSeconds } = item ?? {};
    const answers = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
    const fail = message => { throw new Error(`Question ${index + 1}: ${message}`); };
    if (typeof text !== "string" || !text.trim()) fail("Enter question text.");
    if (!Array.isArray(options) || options.length < 2 || options.length > 5 ||
        options.some(option => typeof option !== "string" || !option.trim())) fail("Provide 2–5 non-empty options.");
    if (!answers.length || new Set(answers).size !== answers.length ||
        answers.some(i => !Number.isInteger(i) || i < 0 || i >= options.length)) fail("Check the correct answer indices. Start at 0.");
    if (difficulty !== undefined && !["easy", "medium", "hard"].includes(difficulty)) fail("Use easy, medium or hard.");
    if (timeLimitSeconds !== undefined && (!Number.isInteger(timeLimitSeconds) || timeLimitSeconds <= 0)) fail("Use a positive whole number of seconds.");
    return { topicId, text: text.trim(), options, correctAnswer: answers, difficulty, explanation, tags, timeLimitSeconds };
  });
}
