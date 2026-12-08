// One name of the API reference.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiEntryView } from "../../../components/ApiEntryView";
import { api, apiByName } from "../../../lib/docs";
import { canonical } from "../../../lib/site";

interface Params {
  name: string;
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return api.names.map((name) => ({ name }));
}

export async function generateMetadata({ params }: { params: Promise<Params> | Params }): Promise<Metadata> {
  const item = apiByName((await params).name);
  if (!item) return {};
  const description = item.summary || `${item.name}: ${item.kind} of react-gridix.`;
  return { title: item.name, description, alternates: canonical(`/api/${item.name}/`) };
}

export default async function ApiPage({ params }: { params: Promise<Params> | Params }) {
  const item = apiByName((await params).name);
  if (!item) notFound();
  return (
    <main className="main" id="main" style={{ gridTemplateColumns: "minmax(0, 60rem)" }}>
      <ApiEntryView item={item} />
    </main>
  );
}
