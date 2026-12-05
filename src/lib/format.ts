export function formatDay(value: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}

export function formatWhen(value: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(value);
}

export function scoreLabel(score: number) {
  const labels = [
    "The name is new",
    "I only recognise the name",
    "I need the explanation again",
    "I can follow if someone starts",
    "I can start, then I stall",
    "I finish a familiar example slowly",
    "I finish a familiar example alone",
    "I can handle a small twist",
    "I can explain it aloud",
    "I spot the trap before I fall in",
    "I could teach it from memory",
  ];
  return labels[score] ?? "Self score";
}
