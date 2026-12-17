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

test("DAA replaces second-year statistics without affecting third-year uploads", () => {
  const summary = [{ subject: "Probability & Statistics", count: 2 }, { subject: "DAA", count: 3 }];
  const cards = getYearSubjects("2nd Year", summary, {});
  assert.equal(cards.length, 8);
  assert.equal(cards[7].label, "Design and Analysis of Algorithms (DAA)");
  assert.equal(cards[7].total, 3);
  assert.equal(getYearSubjects("3rd Year", summary.slice(0, 1), {}).at(-1).total, 2);
});

test("first year includes Mathematics-II, C++ data structures and Semiconductor Physics before and after uploads", () => {
  const names = ["Mathematics-II", "Basic Data Structures in C++", "Semiconductor Physics"];
  const cards = getYearSubjects("1st Year", [], {});
  assert.deepEqual(cards.slice(-names.length).map(card => card.label), names);
  const uploads = names.map(subject => ({ subject, count: 1 }));
  const updated = getYearSubjects("1st Year", uploads, {});
  assert.equal(updated.length, cards.length);
  assert.deepEqual(updated.slice(-names.length).map(card => card.total), [1, 1, 1]);
});
