// One order for the home shortcuts, research links and full project list.
export const experiments = [
  "second-cut",
  "qegk-vision",
  "crisp-memory-preview",
  "after-the-click",
];

export function projectRank(id: string) {
  const index = experiments.indexOf(id);
  return index === -1 ? experiments.length : index;
}
