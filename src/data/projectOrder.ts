import studies from "./studies.json";

// Standalone studies ship their own pages in public/projects/<id>/.
const standalone = ["shuffle-scope"];

export function hasProjectPage(id: string) {
  return standalone.includes(id) || Object.hasOwn(studies, id);
}

// One order for the home shortcuts, research links and full project list.
export const experiments = [
  ...standalone,
  "adaptive-stabilizer-readout",
  "second-cut",
  "qegk-vision",
  "crisp-memory-preview",
  "after-the-click",
];

export function projectRank(id: string) {
  const index = experiments.indexOf(id);
  return index === -1 ? experiments.length : index;
}
