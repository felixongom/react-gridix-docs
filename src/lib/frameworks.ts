// The list of frameworks. Kept apart from framework.ts (a client module) so server components, such as the root layout, can read it.
export type FrameworkId = "react" | "vue";

export interface FrameworkInfo {
  id: FrameworkId;
  label: string;
  /** False until that version of the package exists: the switch shows it but cannot select it. */
  enabled: boolean;
  pkg: string;
  install: string;
}

/** The frameworks of the documentation. Vue has its own pages (source/VUE.md, shown under "Vue" in the sidebar when Vue is selected). */
export const FRAMEWORKS: FrameworkInfo[] = [
  { id: "react", label: "React", enabled: true, pkg: "react-gridix", install: "npm install react-gridix" },
  { id: "vue", label: "Vue", enabled: true, pkg: "vue-gridix", install: "npm install vue-gridix" },
];

