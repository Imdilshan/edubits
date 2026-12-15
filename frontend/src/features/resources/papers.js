// Keep server order. Titles and exam labels can repeat across uploads.
export function groupPapers(resources) {
  const papers = new Map();
  for (const resource of resources) {
    const { paperKey, _id } = resource;
    const id = paperKey || _id;
    if (!papers.has(id)) papers.set(id, { id, paperKey });
    const variant = resource.variant === "solution" ? "solution" : "questions";
    papers.get(id)[variant] ??= resource;
  }
  return [...papers.values()];
}
