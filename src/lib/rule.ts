export type TopicScore = {
  name: string;
  selfScore: number;
};

export type WeakPick = {
  name: string;
  selfScore: number;
  tieCount: number;
};

export function compareTopicNames(left: string, right: string) {
  const primary = left.localeCompare(right, "en", { sensitivity: "base" });
  if (primary !== 0) return primary;
  return left.localeCompare(right, "en");
}

export function pickWeakTopic(topics: TopicScore[]): WeakPick {
  if (topics.length === 0) {
    throw new Error("A sheet needs at least one topic before WEAK_TOPIC can file.");
  }

  const cleaned = topics.map((topic) => ({
    name: topic.name.trim(),
    selfScore: topic.selfScore,
  }));

  for (const topic of cleaned) {
    if (!topic.name) throw new Error("Each topic needs a name.");
    if (!Number.isInteger(topic.selfScore) || topic.selfScore < 0 || topic.selfScore > 10) {
      throw new Error("Each self score must be a whole number from 0 to 10.");
    }
  }

  const names = new Set<string>();
  for (const topic of cleaned) {
    const key = topic.name.toLocaleLowerCase("en");
    if (names.has(key)) throw new Error(`“${topic.name}” is listed twice on this sheet.`);
    names.add(key);
  }

  const lowest = Math.min(...cleaned.map((topic) => topic.selfScore));
  const tied = cleaned
    .filter((topic) => topic.selfScore === lowest)
    .sort((left, right) => compareTopicNames(left.name, right.name));
  const winner = tied[0];
  if (!winner) throw new Error("WEAK_TOPIC could not choose a topic.");

  return { name: winner.name, selfScore: lowest, tieCount: tied.length };
}

export function describeFiling(topics: TopicScore[], picked: WeakPick) {
  const scores = [...topics]
    .sort((left, right) => compareTopicNames(left.name, right.name))
    .map((topic) => `${topic.name} ${topic.selfScore}`)
    .join(", ");
  const tie =
    picked.tieCount > 1
      ? `${picked.tieCount} topics shared the lowest self score, so the name that comes first alphabetically was filed.`
      : "That topic was the only one at the lowest self score.";
  return `Filed ${picked.name} at self score ${picked.selfScore}. ${tie} Scores: ${scores}. This is the lowest self score, not an exam result.`;
}
