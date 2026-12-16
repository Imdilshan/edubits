export const QUESTION_COUNT = 10;

export function getTopicList(topics, mode, query) {
  const category = topics.filter(topic => topic.mode === mode);
  const term = query.trim().toLowerCase();
  const visible = category.filter(topic =>
    [topic.name, topic.description].some(text => text?.toLowerCase().includes(term))
  ).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  return {
    visible,
    total: category.length,
    completed: category.filter(topic => topic.completed).length,
    unlocked: category.filter(topic => topic.unlocked).length,
  };
}
