"use client";
// The live grid on the home page. Every feature of the grid is off until you switch it on, so here each one is a checkbox:
// ticking it adds the prop to the grid AND to the code shown underneath, which is what you would write in your own app.
import { useMemo, useState } from "react";
import { DataGrid, type ColumnDef } from "react-gridix";
import { makeEmployees, money, type Employee } from "../demos/data";
import { highlightTs } from "../lib/highlight";

const rows = makeEmployees(40);

interface Option {
  key: string;
  label: string;
  /** The line this option adds to the <DataGrid> tag (empty when it is only a column setting). */
  prop?: string;
  /** The setting it adds to each column definition. */
  column?: string;
  /** What the option does, shown under the grid when it is on. */
  hint: string;
}

const OPTIONS: Option[] = [
  { key: "sort", label: "Sorting", column: "sortable: true", hint: "Click a header to sort. Shift+click adds a second sort." },
  { key: "search", label: "Search", prop: "searchable", hint: "Type in the search box above the grid." },
  { key: "filter", label: "Filters", column: "filterable: true", hint: "Open the filter icon in a header: text, number and choice filters." },
  { key: "edit", label: "Editing", prop: "editable", column: "editable: true", hint: "Double-click a cell, or select it and press Enter. Escape cancels." },
  { key: "select", label: "Row selection", prop: 'rowSelection="multiple"', hint: "Tick rows with the checkboxes, or use the one in the header for all." },
  { key: "fill", label: "Fill handle", prop: "fill", hint: "Select a cell and drag the small square in its corner down." },
  { key: "chart", label: "Charts", prop: "chart", hint: "Select cells in a number column, right-click and choose Chart." },
  { key: "export", label: "Export", prop: "exportable", hint: "The Export button saves CSV, Excel, JSON or PDF." },
  { key: "animate", label: "Row animations", prop: "animateRows", hint: "Sort or filter and watch the rows move." },
];

export function HomeTry() {
  const [on, setOn] = useState<Record<string, boolean>>({ sort: true, search: true, edit: true });
  const flag = (k: string) => !!on[k];

  const columns = useMemo<ColumnDef<Employee>[]>(
    () => [
      { field: "name", headerName: "Name", sortable: flag("sort"), filterable: flag("filter"), editable: flag("edit"), minWidth: 150 },
      { field: "department", headerName: "Department", sortable: flag("sort"), filterable: flag("filter"), editable: flag("edit") },
      { field: "salary", headerName: "Salary", type: "number", align: "right", sortable: flag("sort"), filterable: flag("filter"), editable: flag("edit"), valueFormatter: ({ value }) => money.format(value) },
      { field: "rating", headerName: "Rating", type: "number", align: "right", sortable: flag("sort"), filterable: flag("filter"), editable: flag("edit"), width: 100 },
      { field: "status", headerName: "Status", sortable: flag("sort"), filterable: flag("filter") },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [on],
  );

  // The code that matches the switches: the column settings first, then the props of the grid
  const code = useMemo(() => {
    const colFlags = OPTIONS.filter((o) => on[o.key] && o.column).map((o) => o.column);
    const extra = colFlags.length ? ", " + colFlags.join(", ") : "";
    const lines = [
      "const columns: ColumnDef<Employee>[] = [",
      `  { field: "name", headerName: "Name"${extra} },`,
      `  { field: "salary", headerName: "Salary", type: "number"${extra} },`,
      "  // …",
      "];",
      "",
      "<DataGrid",
      "  columns={columns}",
      "  rows={rows}",
      "  getRowId={(r) => r.id}",
    ];
    for (const o of OPTIONS) if (on[o.key] && o.prop) lines.push("  " + o.prop);
    lines.push("  pagination", "  pageSize={6}", "/>");
    return lines.join("\n");
  }, [on]);

  const active = OPTIONS.filter((o) => on[o.key]);

  return (
    <div className="try">
      <div className="try-bar">
        <strong>Switch features on</strong>
        {OPTIONS.map((o) => (
          <label key={o.key}>
            <input type="checkbox" checked={flag(o.key)} onChange={(e) => setOn((s) => ({ ...s, [o.key]: e.target.checked }))} />
            {o.label}
          </label>
        ))}
      </div>
      <div className="try-grid">
        <DataGrid<Employee>
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
          searchable={flag("search")}
          editable={flag("edit")}
          rowSelection={flag("select") ? "multiple" : false}
          fill={flag("fill")}
          clipboard={flag("fill") || flag("edit")}
          undoRedo={flag("edit")}
          chart={flag("chart")}
          exportable={flag("export")}
          animateRows={flag("animate")}
          pagination
          pageSize={6}
        />
      </div>
      <p className="try-note" aria-live="polite">
        {active.length === 0 ? "Everything is off: the grid shows its rows and nothing else. Switch a feature on above." : active.map((o) => o.hint).join(" ")}
      </p>
      <div className="code" data-lang="tsx" data-framework="react">
        <div className="code-bar">
          <span className="code-lang">tsx</span>
          {/* the copy button is handled by CodeEnhancer, like every other code block */}
          <button type="button" className="code-copy">
            Copy
          </button>
        </div>
        <pre>
          {/* coloured like the code blocks of the documentation */}
          <code className="hljs language-tsx" dangerouslySetInnerHTML={{ __html: highlightTs(code) }} />
        </pre>
      </div>
    </div>
  );
}
