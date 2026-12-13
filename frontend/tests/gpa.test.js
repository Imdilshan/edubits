import test from "node:test";
import assert from "node:assert/strict";
import { calculateSemester, calculateCumulative } from "../src/utils/gpa.js";

test("Qualified and unfinished rows carry no weight into CGPA", () => {
  const semester = calculateSemester([
    { credit: "4", grade: 9 }, { credit: "3", grade: "8" }, { credit: 3, grade: 7 },
    { credit: 2, grade: "qualified" }, { credit: 4, grade: "" }, { credit: "", grade: 10 },
  ]);
  assert.deepEqual(semester, { sgpa: 8.1, credits: 10 });
  const saved = JSON.parse(JSON.stringify(semester));
  assert.equal(calculateCumulative([saved, { sgpa: "9", credits: "20" }]).cgpa, 8.7);
});

test("a semester without graded credits has no result", () => {
  assert.equal(calculateSemester([{ grade: "qualified", credit: 4 }]), null);
  assert.equal(calculateCumulative([{ sgpa: "", credits: 20 }]), null);
});

test("a failing grade counts toward credits even at zero SGPA", () => {
  const failed = calculateSemester([{ credit: 3, grade: 0 }]);
  assert.deepEqual(failed, { sgpa: 0, credits: 3 });
  const summary = calculateCumulative([failed, { sgpa: 8, credits: 9 }]);
  assert.equal(summary.cgpa, 6);
  assert.equal(summary.history[0].sgpa, 0);
});

test("ordinary semester weights and rounding are preserved", () => {
  assert.equal(calculateSemester([{ credit: 2, grade: 9 }, { credit: 1, grade: 8 }]).sgpa, 8.67);
  assert.equal(calculateCumulative([{ sgpa: 8, credits: 20 }, { sgpa: 9, credits: 30 }]).cgpa, 8.6);
});
