import { useState } from "react";
import { DataGrid, type ColumnDef, type GridFooterContext, type PaginationPosition } from "../../src";

// A second, smaller data set for the controlled-state example at the bottom
const smallRows = () => makeEmployees(50);
import { makeEmployees, money, type Employee } from "../data";

const rows = makeEmployees(200);

const columns: ColumnDef<Employee>[] = [
  // Row numbers: counted again after every search, filter or sort. Needs no data, so its field starts with "#".
  { field: "#", type: "sequence", headerName: "No.", width: 64, align: "center" },
  { field: "id", sortable: true, headerName: "ID", type: "number", width: 70 },
  { field: "name", sortable: true, headerName: "Name" },
  { field: "department", sortable: true, headerName: "Department" },
  { field: "salary", sortable: true, headerName: "Salary", type: "number", align: "right", valueFormatter: ({ value: v }) => money.format(v) },
];

const positions: { value: PaginationPosition; label: string }[] = [
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "both", label: "Both" },
];

/**
 * A custom footer. The grid gives it the page state and four functions: start, previous, next and end.
 * It is a normal component, so it can keep its own state (here the "go to page" box) with hooks.
 */
function MyFooter({ page, pageCount, totalRows, selectedCount, isFirstPage, isLastPage, start, previous, next, end, goTo, pageSize, pageSizeOptions, setPageSize }: GridFooterContext) {
  const [jump, setJump] = useState("");
  return (
    <div className="demo-footer" data-testid="my-footer">
      <span>
        {totalRows} students{selectedCount > 0 ? `, ${selectedCount} selected` : ""}
      </span>
      <span className="demo-footer-buttons">
        <button onClick={start} disabled={isFirstPage} aria-label="First page">
          Start
        </button>
        <button onClick={previous} disabled={isFirstPage} aria-label="Previous page">
          Previous
        </button>
        <strong>
          {page} / {pageCount}
        </strong>
        <button onClick={next} disabled={isLastPage} aria-label="Next page">
          Next
        </button>
        <button onClick={end} disabled={isLastPage} aria-label="Last page">
          End
        </button>
      </span>
      <span>
        <input
          aria-label="Go to page"
          size={3}
          inputMode="numeric"
          placeholder="page"
          value={jump}
          onChange={(e) => setJump(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && jump !== "") goTo(Number(jump)); // goTo takes the page number, 1 is the first
          }}
        />{" "}
        <select aria-label="Rows per page" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
          {pageSizeOptions.map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </select>
      </span>
    </div>
  );
}

export function PaginationDemo() {
  const [position, setPosition] = useState<PaginationPosition>("top");
  const [pagination, setPagination] = useState(true);
  const [animate, setAnimate] = useState(true);
  // Both bars can be removed completely, even though searchable and pagination are on
  const [toolbar, setToolbar] = useState(true);
  const [footer, setFooter] = useState(true);
  // "default" = the built-in slide-up; the others are classes from demo.css (your own CSS class works the same way)
  const [animation, setAnimation] = useState<"default" | "demo-row-fade" | "demo-row-zoom">("default");
  const [ctlPage, setCtlPage] = useState(0);
  const [ctlSearch, setCtlSearch] = useState("");
  const [ctlRows] = useState(smallRows);

  return (
    <>
      <div className="demo-controls">
        <span>Page info position:</span>
        {positions.map((p) => (
          <label key={p.value}>
            <input
              type="radio"
              name="position"
              checked={position === p.value}
              disabled={!pagination}
              onChange={() => setPosition(p.value)}
            />
            {p.label}
          </label>
        ))}
        <label>
          <input type="checkbox" checked={pagination} onChange={(e) => setPagination(e.target.checked)} />
          Pagination
        </label>
        <label>
          <input type="checkbox" checked={toolbar} onChange={(e) => setToolbar(e.target.checked)} />
          Show toolbar
        </label>
        <label>
          <input type="checkbox" checked={footer} onChange={(e) => setFooter(e.target.checked)} />
          Show footer
        </label>
        <label>
          <input type="checkbox" checked={animate} onChange={(e) => setAnimate(e.target.checked)} />
          Animate rows
        </label>
        <label>
          Animation:{" "}
          <select aria-label="Row animation" value={animation} onChange={(e) => setAnimation(e.target.value as typeof animation)}>
            <option value="default">Slide up (built in)</option>
            <option value="demo-row-fade">Fade from left (custom class)</option>
            <option value="demo-row-zoom">Zoom in (custom class)</option>
          </select>
        </label>
      </div>
      <DataGrid
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        searchable
        pagination={pagination}
        paginationPosition={position}
        pageSize={10}
        pageSizeOptions={[5, 10, 20, 50]}
        maxHeight={pagination ? undefined : 360}
        striped
        animateRows={animate}
        showToolbar={toolbar}
        showFooter={footer}
        rowAnimationClassName={animation === "default" ? undefined : animation}
      />
      <p className="demo-note">
        With pagination off, all 200 rows scroll inside the grid (maxHeight 360) with a sticky header, and only the row count shows.
      </p>

      <h2 className="demo-heading">Controlled state</h2>
      <p className="demo-note">
        This grid's page and search text live in this page's state, so outside controls can change them. The grid reports changes through
        <code> onPageChange</code> and <code>onSearchChange</code>.
      </p>
      <div className="demo-controls">
        <button onClick={() => setCtlPage(2)}>Go to page 3</button>
        <input aria-label="Outside search" placeholder="Outside search" value={ctlSearch} onChange={(e) => setCtlSearch(e.target.value)} />
        <span data-testid="ctl-state">page={ctlPage} search="{ctlSearch}"</span>
      </div>
      <DataGrid
        columns={columns}
        rows={ctlRows}
        getRowId={(r) => r.id}
        pagination
        pageSize={5}
        page={ctlPage}
        onPageChange={setCtlPage}
        search={ctlSearch}
        onSearchChange={setCtlSearch}
        searchable
      />

      <h2 className="demo-heading">Custom footer</h2>
      <p className="demo-note">
        <code>footer</code> takes a function (or a component) that returns your own footer. It is given the page state and the functions
        <code> start</code>, <code>previous</code>, <code>next</code> and <code>end</code>, plus <code>goTo(page)</code> and <code>setPageSize(n)</code>.
      </p>
      <DataGrid
        columns={columns}
        rows={ctlRows}
        getRowId={(r) => r.id}
        pagination
        pageSize={5}
        pageSizeOptions={[5, 10, 20]}
        rowSelection="multiple"
        // A component is fine; so is an inline function: footer={(ctx) => <div>Page {ctx.page}</div>}
        footer={(ctx) => <MyFooter {...ctx} />}
      />
    </>
  );
}
