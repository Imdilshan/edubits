import test from "node:test";
import assert from "node:assert/strict";
import { timeLabel, toggleChoice, recordChoice } from "../src/features/quiz/utils/round.js";

const question = { _id: "a", timeLimitSeconds: 15 };

test("preview includes default and mixed time limits", () => {
  assert.equal(timeLabel([question, question]), "15s");
  assert.equal(timeLabel([{}, question]), "15–30s");
});

test("single choice replaces the current answer", () => {
  assert.deepEqual(toggleChoice([0], 1, false), [1]);
});

test("multiple choices can be added and removed independently", () => {
  const choices = toggleChoice([0], 2, true);
  assert.deepEqual(choices, [0, 2]);
  assert.deepEqual(toggleChoice(choices, 0, true), [2]);
});

test("confirmation records elapsed time and timeout discards unconfirmed choices", () => {
  assert.deepEqual(recordChoice(question, [1], 4), {
    questionId: "a", selectedOptions: [1], timedOut: false, timeTakenSeconds: 11,
  });
  assert.deepEqual(recordChoice(question, [1], -1), {
    questionId: "a", selectedOptions: [], timedOut: true, timeTakenSeconds: 15,
  });
});
