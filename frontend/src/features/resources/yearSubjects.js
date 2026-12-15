const SUBJECTS_BY_YEAR = {
  "1st Year": ["Mathematics-I", "Digital Electronics", "Engineering Physics", "LTPS", "Biology"],
  "2nd Year": ["COA", "DBMS", "ADSA", "Machine Learning", "Software Engineering", "Operating System", "Java", "Probability & Statistics"],
  "3rd Year": ["PBL_Java", "Computer Networks", "Probability & Statistics"],
  "4th Year": ["Ethical Hacking"],
};

// Keep the stored subject key for existing uploads and links.
export function subjectLabel(year, subject) {
  return year === "2nd Year" && subject === "Machine Learning" ? "Discrete Mathematics" : subject;
}

export function getYearSubjects(year, summary, progressMap) {
  const uploads = new Map(summary.map(item => [item.subject, item]));
  const names = new Set([...(SUBJECTS_BY_YEAR[year] || []), ...uploads.keys()]);
  return Array.from(names, subject => {
    const { count = 0, paperKeys = [] } = uploads.get(subject) || {};
    const attempted = paperKeys.filter(key => progressMap[key]?.attempted).length;
    return { subject, label: subjectLabel(year, subject), total: count, attempted };
  });
}
