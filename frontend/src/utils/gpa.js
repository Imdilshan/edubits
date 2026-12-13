function hasNumber(value) {
  return (typeof value === "number" || (typeof value === "string" && value.trim() !== ""))
    && Number.isFinite(Number(value));
}

// Use one set of graded credits for both the displayed SGPA and the saved semester.
export function calculateSemester(subjects) {
  let credits = 0;
  let points = 0;
  for (const { credit, grade } of subjects) {
    if (grade === "qualified" || !hasNumber(grade) || !hasNumber(credit)) continue;
    const weight = Math.min(10, Number(credit));
    if (weight <= 0 || Number(grade) < 0 || Number(grade) > 10) continue;
    credits += weight;
    points += weight * Number(grade);
  }
  return credits ? { sgpa: Number((points / credits).toFixed(2)), credits } : null;
}

export function calculateCumulative(semesters) {
  let credits = 0;
  let points = 0;
  const history = [];
  for (const semester of semesters) {
    if (!hasNumber(semester.sgpa) || !hasNumber(semester.credits)) continue;
    const sgpa = Number(semester.sgpa);
    const weight = Math.min(200, Number(semester.credits));
    if (sgpa < 0 || sgpa > 10 || weight <= 0) continue;
    credits += weight;
    points += sgpa * weight;
    history.push({ label: semester.label || `Sem ${history.length + 1}`, sgpa: Number(sgpa.toFixed(2)) });
  }
  return credits ? { cgpa: Number((points / credits).toFixed(2)), history } : null;
}
