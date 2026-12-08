// One entry of the API reference: a component, an interface, a type or a constant, with its members as a table.
// Every member row has an id (`#rowSelection`), so a link can point at one property.
import Link from "next/link";
import { TypeText } from "./TypeText";
import type { ApiItem } from "../lib/types";

const KIND_LABEL: Record<ApiItem["kind"], string> = {
  component: "Component",
  interface: "Interface",
  type: "Type",
  constant: "Constant",
};

export function ApiEntryView({ item }: { item: ApiItem }) {
  return (
    <article className="api-entry">
      <p className="api-kind">{KIND_LABEL[item.kind]}</p>
      <h1 className="api-name">
        {item.name}
        {item.generics.length > 0 && <span className="type">{`<${item.generics.join(", ")}>`}</span>}
      </h1>

      {item.deprecated && <p className="api-default"><strong>Deprecated.</strong> {item.deprecated}</p>}
      {item.html && <div className="api-desc" dangerouslySetInnerHTML={{ __html: item.html }} />}

      <dl className="api-facts">
        {item.propsType && (
          <>
            <dt>Props</dt>
            <dd>
              <TypeText type={item.propsType} self={item.name} />
            </dd>
          </>
        )}
        {item.extends && item.extends.length > 0 && (
          <>
            <dt>Extends</dt>
            <dd>
              <TypeText type={item.extends.join(", ")} self={item.name} />
            </dd>
          </>
        )}
        {item.default && (
          <>
            <dt>Default</dt>
            <dd>
              <code>{item.default}</code>
            </dd>
          </>
        )}
      </dl>

      {item.declHtml && (
        <section aria-label="Declaration">
          <h2 className="visually-hidden">Declaration</h2>
          <div dangerouslySetInnerHTML={{ __html: item.declHtml }} />
        </section>
      )}

      {item.members.length > 0 && (
        <section aria-labelledby="members">
          <h2 id="members" style={{ fontFamily: "var(--font-display)", fontSize: 22, margin: "32px 0 12px" }}>
            {item.kind === "component" ? "Props" : "Members"} <span className="type">({item.members.length})</span>
          </h2>
          <div className="table-wrap">
            <table className="api-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Type</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {item.members.map((m) => (
                  <tr key={m.name} id={m.name}>
                    <td>
                      <a href={`#${m.name}`} style={{ color: "inherit", textDecoration: "none" }}>
                        {m.name}
                      </a>
                      {m.optional && <span className="opt">?</span>}
                      {m.readonly && <div className="api-default">readonly</div>}
                    </td>
                    <td>
                      <TypeText type={m.type} self={item.name} />
                    </td>
                    <td>
                      <div className="api-desc">
                        {m.deprecated && <p><strong>Deprecated.</strong> {m.deprecated}</p>}
                        {m.html ? <div dangerouslySetInnerHTML={{ __html: m.html }} /> : <span className="api-default">No description.</span>}
                        {m.default && (
                          <p className="api-default">
                            Default: <code>{m.default}</code>
                          </p>
                        )}
                        {m.examples.map((ex, i) => (
                          <div key={i} dangerouslySetInnerHTML={{ __html: ex }} />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {item.examples.length > 0 && (
        <section aria-labelledby="examples">
          <h2 id="examples" style={{ fontFamily: "var(--font-display)", fontSize: 22, margin: "32px 0 12px" }}>
            Examples
          </h2>
          {item.examples.map((ex, i) => (
            <div key={i} dangerouslySetInnerHTML={{ __html: ex }} />
          ))}
        </section>
      )}

      <p className="edit-link">
        <Link href="/api/">← All names</Link>
      </p>
    </article>
  );
}
