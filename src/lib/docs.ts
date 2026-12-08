// Reads the generated data. Server components only: these files are large and must not reach the browser bundle.
import docsJson from "../../.generated/docs.json";
import apiJson from "../../.generated/api.json";
import demosJson from "../../.generated/demos.json";
import type { ApiData, ApiItem, DemoData, DocPageData, DocsData } from "./types";

export const docs = docsJson as unknown as DocsData;
export const api = apiJson as unknown as ApiData;
export const demos = demosJson as unknown as DemoData[];

export const pageBySlug = (slug: string): DocPageData | undefined => docs.pages[slug];
export const apiByName = (name: string): ApiItem | undefined => api.items.find((i) => i.name === name);
export const demoById = (id: string): DemoData | undefined => demos.find((d) => d.id === id);
