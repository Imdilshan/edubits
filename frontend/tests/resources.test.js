import { groupPapers } from "../src/features/resources/papers.js";
import test from "node:test";
import assert from "node:assert/strict";
import { getYearSubjects } from "../src/features/resources/yearSubjects.js";

test("uploaded subjects appear alongside existing subjects without duplicate cards", () => {
  const subjects = getYearSubjects("3rd Year", [
    { subject: "Computer Networks", count: 2, paperKeys: ["a", "b"] },
    { subject: "Business Analytics", count: 0, paperKeys: [] },
    { subject: "Web Development Fundamentals", count: 1, paperKeys: ["c"] },
  ], { b: { attempted: true } });
  assert.equal(subjects.filter(s => s.subject === "Computer Networks").length, 1);
  assert.equal(subjects.find(s => s.subject === "Computer Networks").attempted, 1);
  assert.equal(subjects.find(s => s.subject === "Business Analytics").total, 0);
  assert.equal(subjects.find(s => s.subject === "Web Development Fundamentals").total, 1);
  assert.ok(subjects.some(s => s.subject === "PBL_Java"));
});

test("PYQs retain repeated exam labels, custom titles and more than six papers", () => {
  const questions = Array.from({ length: 8 }, (_, i) => ({
    paperKey: String(i), title: i ? "MST 1" : "Practice set", variant: "questions",
  }));
  const solution = { paperKey: "2", variant: "solution" };
  const papers = groupPapers([...questions, solution]);
  assert.deepEqual(papers.map(p => p.questions), questions);
  assert.equal(papers[2].solution, solution);
  assert.equal(papers[1].solution, undefined);
});

test("single and legacy PDFs need no exam tag or paired solution", () => {
  const file = { _id: "a", title: "2025" };
  assert.equal(groupPapers([file])[0].questions, file);
  assert.equal(groupPapers([file, { ...file, _id: "b" }]).length, 2);
  assert.deepEqual(groupPapers([]), []);
});

test("second year shows Discrete Mathematics fourth and Java seventh with existing uploads", () => {
  const cards = getYearSubjects("2nd Year", [{ subject: "Machine Learning", count: 2 }], {});
  assert.equal(cards[3].label, "Discrete Mathematics");
  assert.equal(cards[3].total, 2);
  assert.equal(cards[6].label, "Java");
  assert.equal(cards.length, 8);
});
