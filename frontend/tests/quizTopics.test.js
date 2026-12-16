import assert from "node:assert/strict";
import test from "node:test";
import { getTopicList } from "../src/features/quiz/utils/topicList.js";

const topics = [
  { name: "Java", mode: "viva", unlocked: true, completed: true, order: 2 },
  { name: "Networks", description: "Routing", mode: "viva", unlocked: false, order: 1 },
  { name: "Java", mode: "nptel", unlocked: true },
];

test("search preserves category totals and locks", () => {
  const list = getTopicList(topics, "viva", " ROUTing ");
  assert.deepEqual(list, { visible: [topics[1]], total: 2, unlocked: 1, completed: 1 });
  assert.equal(list.visible[0].unlocked, false);
  assert.deepEqual(getTopicList(topics, "nptel", "java").visible, [topics[2]]);
});

test("clearing search restores topic order without changing the source", () => {
  assert.deepEqual(getTopicList(topics, "viva", "unknown").visible, []);
  assert.deepEqual(getTopicList(topics, "viva", "").visible.map(t => t.name), ["Networks", "Java"]);
  assert.equal(topics[0].name, "Java");
});
