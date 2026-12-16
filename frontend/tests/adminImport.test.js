import { test } from "node:test";
import assert from "node:assert/strict";
import { prepareQuestions } from "../src/features/resources/components/questionImport.js";

const item = { text: "Example", options: ["A", "B"], correctAnswer: 0, topicId: "old" };

test("admin import uses the chosen topic and supports zero and multiple answers", () => {
  const items = prepareQuestions([item, { ...item, correctAnswer: [0, 1] }], "new");
  assert.deepEqual(items.map(q => q.topicId), ["new", "new"]);
  assert.deepEqual(items.map(q => q.correctAnswer), [[0], [0, 1]]);
});

test("admin import rejects invalid question banks before uploading", () => {
  assert.throws(() => prepareQuestions([], "new"));
  assert.throws(() => prepareQuestions([item], ""));
  for (const correctAnswer of [2, -1, null, [], [0, 0]]) {
    assert.throws(() => prepareQuestions([item, { ...item, correctAnswer }], "new"), /Question 2/);
  }
});
