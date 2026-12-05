export function scoreHistogram(scores: number[]) {
  const buckets = Array.from({ length: 11 }, (_, score) => ({ score, count: 0 }));
  for (const score of scores) {
    if (Number.isInteger(score) && score >= 0 && score <= 10) buckets[score].count += 1;
  }
  return buckets;
}

export function countFiledNames(names: string[]) {
  const map = new Map<string, number>();
  for (const name of names) {
    if (!name) continue;
    map.set(name, (map.get(name) || 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name, "en"));
}
