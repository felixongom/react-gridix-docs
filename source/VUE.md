# vue-gridix

A Vue 3 data grid that edits like a spreadsheet: sorting, search, filters, pagination, row selection, cell editing, copy and paste, undo, charts, master headers, themes and CSV export.
It is the Vue sibling of **react-gridix** and uses the same CSS, so both look the same. Every feature is **off until you switch it on** with a prop.

> Status: **0.6.0.** Built to match react-gridix. Some react-gridix features are not here yet; the list is in "Differences from react-gridix". This package was written without Vue installed, so run the four commands in "First run" and report any error.

## Install

```bash
npm install vue-gridix        # vue 3.3+ is a peer dependency
```

```ts
// main.ts: the grid and its style sheet
import { DataGrid } from "vue-gridix";
import "vue-gridix/style.css";
```

```vue
<!-- or register it once for the whole app -->
<script lang="ts">
import { createApp } from "vue";
import { DataGrid } from "vue-gridix";
createApp(App).component("DataGrid", DataGrid).mount("#app");
</script>
```

## First example

```vue
<script setup lang="ts">
import { ref } from "vue";
import { DataGrid, type ColumnDef } from "vue-gridix";

interface Student { id: number; name: string; marks: { maths: number }; passed: boolean }

const rows = ref<Student[]>([
  { id: 1, name: "Amina", marks: { maths: 82 }, passed: true },
  { id: 2, name: "Brian", marks: { maths: 41 }, passed: false },
]);

// `field` can be a dot path: "marks.maths" reads row.marks.maths
const columns: ColumnDef<Student>[] = [
  { field: "name", headerName: "Name", sortable: true, filterable: true, editable: true },
  { field: "marks.maths", headerName: "Maths", type: "number", align: "right", sortable: true, editable: true },
  { field: "passed", type: "boolean" },
];
</script>

<template>
  <!-- v-model:rows receives the rows with the edits in them -->
  <DataGrid v-model:rows="rows" :columns="columns" :get-row-id="(r) => r.id" searchable editable pagination :page-size="10" />
</template>
```

## The grid in five minutes

Three ideas cover most of the library.

1. **Columns describe, props switch on.** A column says what it is (`field`, `type`, `editable`, `sortable` ...). The grid decides what to turn on with props such as `searchable`, `pagination`, `row-selection`, `editable`, `chart`.
2. **`v-model` where you want the state.** `v-model:rows`, `v-model:sort`, `v-model:filters`, `v-model:selected`, `v-model:page`, `v-model:search`, `v-model:columnOrder` and more. Leave them out and the grid keeps its own state.
3. **A template ref for actions.** `grid.value.exportCsv()`, `grid.value.undo()`, `grid.value.getRows()` ... the full list is under "Methods".

```vue
<script setup lang="ts">
import { ref } from "vue";
import { DataGrid, type ColumnDef } from "vue-gridix";

const grid = ref<InstanceType<typeof DataGrid> | null>(null);
const rows = ref([{ id: 1, name: "Amina", score: 82 }, { id: 2, name: "Brian", score: 41 }]);
const columns: ColumnDef<(typeof rows.value)[number]>[] = [
  { field: "name", sortable: true, filterable: true },
  { field: "score", type: "number", align: "right", sortable: true },
];
</script>

<template>
  <button @click="grid?.exportCsv('scores')">Download CSV</button>
  <DataGrid ref="grid" :columns="columns" :rows="rows" searchable pagination :page-size="5" />
</template>
```

## Props

Every prop of `DataGrid`. Types come from the source, so this table is always exact. A prop with a `v-model:` name is two-way: the grid sends `update:<name>` when it changes.

| Name | Type | What it does |
| --- | --- | --- |
| `columns` | `ColumnItem<T>[]` | What to show: one object per column, or a group `{ headerName, children }` that gets a master header above its columns (groups can hold groups). |
| `rows` | `T[]` | The data: one object per row. |
| `getRowId` | `(row: T) => string \| number` | A unique value for every row (for example `row => row.id`). Default: `row.id`, else the position. |
| `defaultColumn` | `Partial<ColumnDef<T>>` | Settings every column starts from (a column's own setting wins). |
| `searchable` | `boolean` | A search box above the grid that looks in every shown column. |
| `searchPlaceholder` | `string` |  |
| `multiSort` | `boolean` | Sorting by several columns (Shift+click a header adds one). |
| `sort` | `SortModel \| SortModel[] \| null` | The sort at the start (or the sort you control with `v-model:sort`). |
| `filters` | `Record<string, FilterValue>` | The filters at the start (or the ones you control with `v-model:filters`): `{ field: value }`. |
| `filterDebounce` | `number` | Milliseconds a typed filter waits before it applies. |
| `pagination` | `boolean` | Splits the rows in pages and shows the pager. |
| `pageSize` | `number` |  |
| `pageSizeOptions` | `number[]` |  |
| `paginationPosition` | `PaginationPosition` |  |
| `rowSelection` | `RowSelectionMode` | Checkboxes to select rows: `"single"` or `"multiple"`. |
| `selected` | `(string \| number)[]` | The ids of the selected rows (`v-model:selected`). |
| `checkboxVariant` | `"button" \| "tick" \| "native"` |  |
| `editable` | `boolean` | Cells can be edited (double-click, or Enter / F2 on a cell) when their column is `editable: true`. |
| `enterMovesDown` | `boolean` | After Enter in an editor, focus moves to the cell below. |
| `compactEditor` | `boolean` | The editor is as tall as the cell and outlines it, so the row does not grow while you edit. |
| `exportable` | `boolean` | An "Export CSV" button in the toolbar. |
| `exportFilename` | `string` |  |
| `theme` | `string` | A theme name: sets `data-rg-theme` (see themes.css). |
| `striped` | `boolean` | Alternate row colours. |
| `stripeColors` | `[string, string]` |  |
| `groupBy` | `string` | Groups the rows by the value of this field: a header row per group that opens and closes. |
| `defaultGroupsCollapsed` | `boolean` | With `groupBy`: the groups start closed. |
| `columnOrder` | `string[]` | The order of the columns, as a list of fields (`v-model:columnOrder`). Without it the order of `columns` is used. |
| `footerRow` | `boolean \| FooterRowOptions` | A summary row under the rows. Columns say what to show with their `footer`. `{ label, scope }` for more. |
| `cellSelection` | `boolean` | Selecting blocks of cells (click, Shift+click, drag, Shift+arrows) and moving between cells with the arrow keys. |
| `clipboard` | `boolean` | Ctrl+C, Ctrl+X, Ctrl+V and Delete on the selected cells. The text is tab-separated, so it pastes to and from Excel and Google Sheets. |
| `undoRedo` | `boolean \| number` | Ctrl+Z and Ctrl+Y for edits, pastes and fills. A number sets how many steps are kept (default 100). |
| `fill` | `boolean` | A small square on the corner of the selection: drag it down to copy the cells into the rows you pass. Ctrl+D fills down. |
| `columnGroups` | `Record<string, string \| null> \| null` | The group each column is in after the user dragged columns into or out of groups: `{ field: groupId \| null }`. `v-model:columnGroups`. |
| `collapsedGroups` | `string[]` | The master headers that are collapsed (by `groupId`). `v-model:collapsedGroups`. Groups can also start collapsed with `defaultCollapsed`. |
| `defaultCollapsedGroups` | `string[]` | The groups that start collapsed (when `collapsedGroups` is not used). |
| `columnMoveAnimation` | `boolean \| number` | Columns slide to their new places while one is dragged. `true` (default), `false`, or the milliseconds the slide takes (default 220). |
| `chart` | `boolean \| ChartOptions` | Charts: select cells, press the "Chart" button (or call `openChart()`), and a chart window opens. `true`, or `{ defaultType, palette ... }`. |
| `contextMenu` | `boolean` | A right-click menu on cells and column headers: copy, cut, paste, undo, chart, sort, fit column. |
| `contextMenuItems` | `(context: ContextMenuContext<T>, defaults: ContextMenuItem[]) => ContextMenuItem[]` | Change the right-click menu: gets where the click happened and the built-in items, returns the items to show. |
| `maxHeight` | `number \| string` | Height at which the grid scrolls (the header stays visible). |
| `defaultSort` | `SortModel \| SortModel[] \| null` | The sort at the start when you do not control `sort`. |
| `defaultColumnOrder` | `string[]` | The column order at the start when you do not control `columnOrder`. |
| `defaultColumnGroups` | `Record<string, string \| null>` | The column groups at the start when you do not control `columnGroups`. |
| `defaultSelectedRowIds` | `(string \| number)[]` | The selected rows at the start when you do not control `selected`. |
| `isRowSelectable` | `(row: T) => boolean` | Return false for rows that must not be selected (their checkbox is disabled). |
| `rowClassName` | `string \| ((row: T, rowIndex: number) => string)` | A class for every row, or a function that returns one per row. |
| `rowStyle` | `CSSProperties \| ((row: T, rowIndex: number) => CSSProperties)` | An inline style for every row, or a function that returns one per row. |
| `columnMenu` | `boolean` | A "Columns" button in the toolbar: tick the columns to show. A column with `hideable: false` is not listed. |
| `hiddenColumns` | `string[]` | The fields of the hidden columns (`v-model:hiddenColumns`). Without it the columns' own `hidden` is the start. |
| `search` | `string` | The search text (`v-model:search`). |
| `page` | `number` | The page, counting from 1 (`v-model:page`, the same number `update:page` sends). |
| `showToolbar` | `boolean` | Set false to hide the toolbar even when search, export or chart are on (drive them yourself with the methods). Default true. |
| `showFooter` | `boolean` | Set false to hide the pager (the rows are still split in pages). Default true. |
| `stickyToolbar` | `boolean` | Keep the toolbar at the top of the window while the PAGE scrolls past a tall grid. |
| `stickyHeader` | `boolean` | Keep the column headers at the top of the window while the PAGE scrolls (under the toolbar when it is sticky too). |
| `stickyOffset` | `number \| string` | Space above the sticky parts (for a fixed site header): a number of pixels or any CSS length. |
| `scrollbar` | `"thin" \| "auto" \| "hidden" \| "custom"` | `"thin"` (default), `"auto"` (the browser's), `"hidden"`, or `"custom"` (style it yourself on `classNames.scroll`). |
| `classNames` | `Partial<Record<GridSlot, string>>` | Extra classes for parts of the grid: `{ root, toolbar, search, scroll, table, thead, headerRow, headerCell, tbody, row, cell, editor, empty, footer, summaryRow, summaryCell }`. |
| `styles` | `Partial<Record<GridSlot, CSSProperties>>` | Inline styles for the same parts. |
| `loadingRows` | `number` | How many placeholder rows to draw while `loading`. Default: the page size (at most 20), or 5 without pagination. |
| `skeletonRow` | `(params: SkeletonRowParams<T>) => VNodeChild` | Draws one placeholder row yourself while `loading` (it gets the row number and the columns). |
| `emptyMessage` | `string` | The same as `emptyText` (the React name). |
| `keyboardNavigation` | `boolean` | Arrow keys move between cells. Set false to switch that off. Default true. |
| `sortIndicator` | `SortIndicatorSetting<T>` | The sort arrow of every column: `"default"` (▲ ▼ ↕), `"arrow"` (one arrow that turns) or a function that returns a node. A column's own `sortIndicator` wins. |
| `sortIndicatorRotate` | `boolean` | Turns a custom sort arrow smoothly when the direction changes. Default true. |
| `tooltipAnimation` | `TooltipAnimation` | How tooltips appear: a row animation name, or `"pop"` / `"grow"`. Default `"fade"`. |
| `tooltipDelay` | `number` | Milliseconds the pointer rests on a cell or header before its tooltip shows. Default 400. |
| `tooltipPlacement` | `"auto" \| "top" \| "bottom"` | Where tooltips open. `"auto"` (default): under the cell, or above it when there is no room. |
| `renderValidation` | `(params: { message: string; column: ColumnDef<T>; row: T; value: string }) => VNodeChild` | Replaces the text of the red validation popup. It gets the message, the column, the row and the rejected text. |
| `stateKey` | `string` | Remembers the layout (order, widths, hidden columns, sort, filters, page size) in localStorage under this name. Give each grid its own. |
| `stateParts` | `GridStatePart[]` | Which parts `stateKey` saves. Default: columnOrder, columnGroups, columnWidths, hiddenColumns, sort, filters, pageSize. |
| `loading` | `boolean` | Shows "Loading…" instead of the rows. |
| `emptyText` | `string` | Text when there are no rows. |

Boolean props are written without a value: `<DataGrid searchable editable />` is the same as `:searchable="true" :editable="true"`.

## Column settings

Every setting a column (`ColumnDef`) accepts. Settings you give to `defaultColumn` apply to every column; a column's own setting wins.

| Name | Type | What it does |
| --- | --- | --- |
| `field` | `FieldPath<T> & string` | Which property of the row the column shows. Dot paths reach into nested objects: `"contact.phone"`. |
| `headerName` | `string` | Header text. Defaults to the field name made readable (`firstName` becomes "First Name"). |
| `type` | `"text" \| "number" \| "boolean" \| "date" \| "sequence"` | Kind of data: sets the default filter, sort and editor. Default `"text"`. |
| `sequenceStart` | `number` | Only for `type: "sequence"`: row numbers that are counted again after every search, filter or sort. It needs no data: give it any `field` that starts with `#`, for example `{ field: "#", type: "sequence" }`. This is the number of the first row (default 1). |
| `sequenceRestartEachPage` | `boolean` | Only for `type: "sequence"`: start again at `sequenceStart` on every page. Default false (the count goes on: 11, 12 ...). |
| `flex` | `number` | Share of the free space this column takes, like CSS `flex-grow`: `flex: 2` gets twice as much as `flex: 1`. The free space is the grid's width minus the columns that have a numeric `width`. A column with `flex` ignores `width` (use `minWidth` to stop it getting too narrow, default 50). Once the user resizes any column the widths stay as they were. |
| `overflow` | `"wrap" \| "ellipsis" \| "clip"` | What happens to text that does not fit: `"wrap"` (new lines), `"ellipsis"` (cut with …) or `"clip"` (just cut). |
| `width` | `number \| string` | Column width (number = px). Without it the table sizes the column from its content. |
| `minWidth` | `number \| string` |  |
| `collapsible` | `boolean` | A resizable column can be dragged all the way to width 0: it closes and a double bar marks the spot (drag the bar, or double-click it, to open it again). Set `false` to keep the column at least 60px wide. A `minWidth` above 0 also stops it from closing. |
| `hideWhenCollapsed` | `boolean` | The column disappears while its master header (column group) is collapsed, and slides back when the group is expanded. A group with at least one such column shows a chevron by its name, and a click on the name collapses it. |
| `maxWidth` | `number \| string` |  |
| `align` | `"left" \| "center" \| "right"` | Text alignment of header and cells. |
| `sortable` | `boolean` | Clicking the header sorts by this column. Off unless set (or set on `defaultColumn`). |
| `filterable` | `boolean` | Shows a filter button in the header. |
| `filterType` | `FilterType` |  |
| `filterOptions` | `(string \| FilterOption)[]` | Choices of a `"select"` filter. Default: every distinct value in the rows. |
| `filterPlaceholder` | `string` |  |
| `filterDebounce` | `number` | Milliseconds to wait after typing before the filter applies. |
| `filterOperators` | `boolean \| TextFilterOperator[]` | A drop-down of comparisons (contains, equals ...) in a text filter. `true` offers all eight. |
| `filterOperator` | `TextFilterOperator` |  |
| `editable` | `boolean \| ((params: CellParams<T>) => boolean)` | Cells of this column can be edited (a function decides cell by cell). Needs `editable` on the grid too. |
| `valueFormatter` | `(params: ValueFormatterParams<T>) => string` | Turns the stored value into the text shown. |
| `valueParser` | `(text: string, row: T) => unknown` | Turns what was typed into the value that is stored. Throw or return `NaN` for numbers to reject it. |
| `validate` | `(value: unknown, row: T) => ValidationResult` | Checks a new value before it is stored. |
| `validationMessage` | `string` | Message shown when `validate` returns false. |
| `comparator` | `(a: any, b: any, rowA: T, rowB: T) => number` | Own sort order for two values. |
| `cellRenderer` | `(params: CellParams<T>) => VNodeChild` | Draws the cell yourself: return text or `h(...)` nodes. A slot named `cell-<field>` does the same. |
| `cellEditor` | `(params: CellEditorParams<T>) => VNodeChild` | Your own editor for this column's cells: return a Vue node (an input, a select ...). Call `onChange` while the user types, `onCommit()` to save (or `onCommit(value)` to save a value) and `onCancel()` to close without saving. |
| `exportValue` | `(value: any, row: T) => string \| number \| boolean \| null \| undefined` | What goes into the CSV / Excel / JSON export for this column. Defaults to the displayed text (dates as `YYYY-MM-DD`). |
| `dateFormat` | `Intl.DateTimeFormatOptions` | `type: "date"`: how the date is shown, as `Intl.DateTimeFormat` options. Default `{ year: "numeric", month: "short", day: "numeric" }`. |
| `dateLocale` | `string` | `type: "date"`: the locale of the shown date, for example `"en-GB"`. Default: the browser's. |
| `dateMin` | `string` | `type: "date"`: the earliest and latest day the date picker accepts, as `"YYYY-MM-DD"`. |
| `dateMax` | `string` |  |
| `tooltip` | `(params: CellParams<T>) => VNodeChild` | A tooltip for the cells of this column: return text or a Vue node (`null` = no tooltip on that cell). |
| `headerTooltip` | `(params: { column: ColumnDef<T>; field: string; headerName: string }) => VNodeChild` | A tooltip for this column's header. |
| `hideable` | `boolean` | Set `false` to keep this column out of the column menu (`columnMenu`), so the user can never hide it. |
| `sortIndicator` | `SortIndicatorSetting<T>` | The sort arrow of this column. Overrides the grid's `sortIndicator`. |
| `filterIndicator` | `(params: { column: ColumnDef<T>; active: boolean; open: boolean }) => VNodeChild` | Your own filter indicator (drawn instead of the default dot). |
| `filterIndicatorClassName` | `string` |  |
| `filterIndicatorStyle` | `CSSProperties` |  |
| `filterPopupClassName` | `string` |  |
| `filterPopupStyle` | `CSSProperties` |  |
| `filterRenderer` | `(params: { column: ColumnDef<T>; value: string; onChange: (value: string) => void }) => VNodeChild` | Replaces the controls inside the text filter popup. `onChange` sets the typed text. |
| `customFilter` | `CustomFilter<T, any>` | A filter of your own (popup content AND the rule). Make it once, give the same object to as many columns as you like. |
| `validationClassName` | `string` | Extra class / inline style for this column's validation popup (it is drawn in `<body>`). |
| `validationStyle` | `CSSProperties` |  |
| `skeleton` | `(params: { rowIndex: number; column: ColumnDef<T> }) => VNodeChild` | Drawn in this column's cells while the grid is `loading` (replaces the grey bar). |
| `headerRenderer` | `(params: { column: ColumnDef<T>; sortDirection: SortDirection \| null }) => VNodeChild` | Draws the header content yourself. A slot named `header-<field>` does the same. |
| `hidden` | `boolean` | Starts hidden. |
| `pinned` | `"left" \| "right"` | Keeps the column in view while the grid scrolls sideways: `"left"` columns sit at the left edge, `"right"` ones at the right edge. Pinned columns are always shown in that order (left ones first, right ones last), and can only be moved inside their own side. |
| `resizable` | `boolean` | A drag handle on the right edge of the header changes the width. Double-click fits the content. |
| `reorderable` | `boolean` | The header can be dragged to another place (within the same pinned side). |
| `footer` | `FooterAggregate \| ((ctx: FooterContext<T>) => VNodeChild)` | A summary in the summary row (needs `footerRow` on the grid): a calculation, or a function that returns what to show. |
| `footerFormatter` | `(value: number) => string` | Formats the number of a calculated summary (default: grouped digits, up to 2 decimals). |
| `className` | `string` | Class names added to every cell, header cell included. |
| `headerClassName` | `string` |  |
| `cellClassName` | `string \| ((params: CellParams<T>) => string \| undefined)` |  |
| `style` | `CSSProperties` |  |
| `headerStyle` | `CSSProperties` |  |
| `cellStyle` | `CSSProperties \| ((params: CellParams<T>) => CSSProperties \| undefined)` |  |

```ts
// Show a date as dd-mm-yy
{ field: "joined", type: "date", valueFormatter: ({ value }) => value ? value.split("-").reverse().join("-") : "" }

// Reject a value: return false, or a message
{ field: "marks.maths", type: "number", editable: true, validate: (v) => (typeof v === "number" && v >= 0 && v <= 100) || "Marks are from 0 to 100" }

// Text filter with a drop-down of comparisons
{ field: "name", filterable: true, filterOperators: true }

// A column that only shows the row number
{ field: "#", headerName: "No.", type: "sequence", width: 60, sortable: false, filterable: false }

// A column that shares the free width with others: "notes" gets twice as much as "city"
{ field: "city", flex: 1 }, { field: "notes", flex: 2 }

// Long text: "ellipsis" cuts it with …, "clip" cuts it, "wrap" breaks the line
{ field: "address", width: 180, overflow: "ellipsis" }

// What goes into the CSV: the number, not the "$52,000" shown on screen
{ field: "salary", valueFormatter: ({ value }) => `$${value.toLocaleString()}`, exportValue: (v) => v }
```

## Sorting

A column with `sortable: true` sorts when its header is clicked: ascending, then descending, then off. Empty values always go last.

```vue
<!-- start sorted (and keep the grid's own state) -->
<DataGrid :columns="columns" :rows="rows" :default-sort="{ field: 'marks.maths', direction: 'desc' }" />

<!-- Shift+click adds a second column; v-model gives you the sort list -->
<DataGrid :columns="columns" :rows="rows" multi-sort v-model:sort="sort" />
```

```ts
// A sort that knows your data: sort grades A < B < C instead of by letters
{ field: "grade", sortable: true, comparator: (a, b) => "ABCDEF".indexOf(a) - "ABCDEF".indexOf(b) }
```

### The sort arrow

```vue
<!-- every column: one arrow that turns around instead of ▲ ▼ ↕ -->
<DataGrid ... sort-indicator="arrow" />
```

```ts
// one column: your own arrow. It gets the direction and, in a multi-sort, the place (1, 2 ...)
{ field: "name", sortable: true,
  sortIndicator: ({ direction, priority }) => h("span", direction === "asc" ? "A→Z" : direction === "desc" ? "Z→A" : "⇅") }
```

A custom arrow turns smoothly when the direction changes. Switch that off with `:sort-indicator-rotate="false"`.

## Searching and filtering

`searchable` adds a search box that looks in every shown column. `filterable: true` on a column adds a small filter button to its header. The kind of filter comes from the column:

| Column | Filter | Value |
| --- | --- | --- |
| `type: "text"` (default) | A text box (`filterOperators: true` adds a drop-down: contains, equals, starts with ...) | `"abc"` or `{ operator, value }` |
| `type: "number"` | Min and max | `{ min?, max? }` |
| `type: "date"` | From and to | `{ from?, to? }` (`"YYYY-MM-DD"`) |
| `filterType: "select"` | A tick per value | `string[]` |
| `filterType: "exact"` | A text box that must match the whole text | `"abc"` |

```ts
{ field: "class", filterable: true, filterType: "select" }                                // values found in the rows
{ field: "class", filterable: true, filterType: "select", filterOptions: ["1A", "1B"] }   // or your own list
{ field: "name", filterable: true, filterOperators: ["contains", "startsWith", "equals"] }
{ field: "name", filterable: true, filterPlaceholder: "Find a student…", filterDebounce: 500 }
```

```vue
<!-- start filtered, or keep the filters yourself -->
<DataGrid :filters="{ class: ['1A'] }" ... />
<DataGrid v-model:filters="filters" v-model:search="text" ... />
```

### Your own filter

A `customFilter` is a component plus the rule. Make it once and give the same object to as many columns as you like.

```ts
import { h } from "vue";
import type { CustomFilter } from "vue-gridix";

// A band picker: the filter value is a list of bands, and a row passes when its band is in the list
const band: CustomFilter<Student, string[]> = {
  component: ({ value = [], onChange, close }) =>
    h("div", [
      ...["Low", "Middle", "High"].map((b) =>
        h("label", { style: "display:block" }, [
          h("input", { type: "checkbox", checked: value.includes(b), onChange: (e: Event) => onChange((e.target as HTMLInputElement).checked ? [...value, b] : value.filter((x) => x !== b)) }),
          " " + b,
        ]),
      ),
      h("button", { onClick: close }, "Done"),
    ]),
  matches: ({ filterValue, value }) => filterValue.includes(bandOf(value as number)),
  isActive: (v) => v.length > 0,
};
const columns = [{ field: "marks.maths", customFilter: band }];
```

`component` also receives `values`: the raw value of that column in every row, for building lists, minimums and maximums.

### Look of the filter button and popup

```ts
{ field: "name", filterable: true,
  filterIndicator: ({ active }) => h("span", active ? "●" : "○"),   // instead of the small dot
  filterIndicatorClassName: "my-dot", filterIndicatorStyle: { color: "teal" },
  filterPopupClassName: "my-popup", filterPopupStyle: { minWidth: "260px" },
  // replace the text box of a text filter (it gets the text and a function to set it)
  filterRenderer: ({ value, onChange }) => h("input", { value, onInput: (e: Event) => onChange((e.target as HTMLInputElement).value) }) }
```

## Editing and validation

Switch on `editable` on the grid and `editable: true` on the columns. Double-click a cell, or press Enter or F2. Enter saves, Escape cancels, Tab and the arrow keys move. Boolean cells toggle with their checkbox.

```vue
<DataGrid v-model:rows="rows" :columns="columns" editable enter-moves-down compact-editor
          @cell-edit="(e) => save(e.rowId, e.field, e.newValue)"
          @validation-error="(e) => console.warn(e.message)" />
```

```ts
{ field: "marks.maths", type: "number", editable: true,
  validate: (v) => (typeof v === "number" && v >= 0 && v <= 100) || "Marks are from 0 to 100" }   // false or a message rejects
{ field: "name", editable: ({ row }) => !row.locked }                                              // editable per row
{ field: "joined", type: "date", editable: true, dateMin: "2020-01-01", dateMax: "2030-12-31" }    // the date picker's limits
```

A rejected value keeps the editor open and shows a red popup above the cell. Change its look, or its content:

```ts
{ field: "marks.maths", validationClassName: "my-bubble", validationStyle: { fontWeight: 600 } }
```
```vue
<DataGrid ... :render-validation="({ message, column }) => h('span', `${column.headerName}: ${message}`)" />
```

### Your own editor

`cellEditor` draws the editor yourself. It gets the draft and four functions. The draft is text, like the built-in editor's, and goes through `valueParser` and `validate` when saved.

```ts
{ field: "grade", editable: true,
  cellEditor: ({ value, onChange, onCommit, onCancel }) =>
    h("select", { value, onChange: (e: Event) => onCommit((e.target as HTMLSelectElement).value), onKeydown: (e: KeyboardEvent) => e.key === "Escape" && onCancel() },
      ["A", "B", "C", "D"].map((g) => h("option", { value: g }, g))) }
```

## Selection and pagination

```vue
<!-- tick rows: "single" or "multiple" -->
<DataGrid v-model:selected="selected" row-selection="multiple" :get-row-id="(r) => r.id" @selection-change="(rows) => console.log(rows.length)" />

<!-- some rows cannot be ticked -->
<DataGrid row-selection="multiple" :is-row-selectable="(row) => !row.locked" :default-selected-row-ids="[1, 2]" />

<!-- pages: the pager shows 10 rows by default -->
<DataGrid pagination :page-size="25" :page-size-options="[10, 25, 100]" pagination-position="both" v-model:page="page" />
```

The header checkbox ticks the rows of the page you see. From code: `grid.selectAll()` ticks every row that matches the search and filters, `grid.clearSelection()` clears.

Your own pager goes in the `footer` slot (see "Slots"). To hide the pager but still split in pages, use `:show-footer="false"` and drive the page with `v-model:page`.

## Pinning, resizing and reordering

```ts
const columns: ColumnDef<Student>[] = [
  // pinned: stays in view while the grid scrolls sideways. "left" columns come first, "right" ones last
  { field: "name", pinned: "left", width: 160 },
  { field: "marks.maths", width: 140 },
  { field: "id", headerName: "Result", pinned: "right", width: 110 },
];
// resizable: drag the right edge of the header (double-click fits the content)
// reorderable: drag the header to move the column (only inside its own side: left, free or right)
const defaultColumn = { resizable: true, reorderable: true };
```

```vue
<!-- remember the layout -->
<DataGrid v-model:column-order="order" @column-resize="(e) => (widths = e.widths)" ... />
```

Give pinned columns a `width` so the page can place them at once.

**Dragging a column:** a faint copy of the column follows the pointer, the other columns slide aside to make a gap, and the column lands in the gap when you let go. Press **Esc** to cancel (the columns slide back). With the keyboard, focus a header and press **Alt+Shift+Left / Right**. Near the left or right edge the grid scrolls by itself. Set `:column-move-animation="false"` to turn the sliding off, or give the milliseconds (`:column-move-animation="400"`).

**Closing a column:** drag the edge of a `resizable` column all the way to the left and it closes to width 0. A double bar stays on the edge; drag it, or double-click it, to open the column again.

```ts
{ field: "notes", resizable: true }                      // can be closed (the default)
{ field: "name",  resizable: true, collapsible: false }  // never narrower than 60px
{ field: "id",    resizable: true, minWidth: 80 }         // a minWidth above 0 also stops it from closing
```

## Master headers (column groups)

Put a group in `columns` next to normal columns. It gets one master header above its columns. A group can hold other groups, so master headers can have master headers (any depth).

```ts
import type { ColumnItem } from "vue-gridix";

const columns: ColumnItem<Student>[] = [
  { field: "name", headerName: "Name", pinned: "left", width: 160 },
  {
    headerName: "Marks",
    groupId: "marks",                       // default: the headerName. Must be unique
    defaults: { align: "right", width: 90 }, // for every column inside (a column's own setting wins)
    children: [
      { field: "marks.maths", headerName: "Maths" },
      { field: "marks.english", headerName: "English" },
      // a group inside a group
      { headerName: "Sciences", children: [{ field: "marks.physics", headerName: "Physics" }, { field: "marks.biology", headerName: "Biology" }] },
    ],
  },
  { field: "id", headerName: "Result" },
];
```

Shortcuts: `pinned`, `resizable`, `filterable`, `sortable`, `editable` and `hidden` can be written on the group itself instead of in `defaults`.

### Collapse a group

Give columns `hideWhenCollapsed: true`. Then the group shows a chevron, and a click on its name closes the group: those columns slide shut and the rest stay. A second click opens it again. A group with no such column does nothing on click unless it says `collapsible: true`.

```ts
{ headerName: "Term 1", groupId: "t1", defaultCollapsed: true, children: [
  { field: "t1.maths", headerName: "Maths" },                          // always visible
  { field: "t1.notes", headerName: "Notes", hideWhenCollapsed: true }, // hidden while "Term 1" is collapsed
] }
```

```vue
<!-- v-model keeps the collapsed groups; the event says which one changed -->
<DataGrid v-model:collapsed-groups="closed" :columns="columns" :rows="rows"
          @group-collapse="(e) => console.log(e.groupId, e.collapsed)" />
```

From code: `grid.value.collapseColumnGroup("marks")` and `grid.value.expandColumnGroup("marks")`.

### Moving columns and groups

Drag a **master header** to move the whole group. Drag a **column** inside a group to reorder it there; drag it onto a column of another group to join that group, or hold the pointer over the **top (master header) row** while you drop to take it out of its group. Pinned columns stay on their own side. `v-model:column-groups` keeps which group every column is in (`{ field: groupId | null }`), `v-model:column-order` keeps the order. Set `reorderable: false` on a group to stop it from being dragged.

### Your own master header

```ts
{ headerName: "Marks", children: [...],
  headerRenderer: ({ headerName, collapsed, fields }) => h("em", `${headerName} (${fields.length})${collapsed ? " …" : ""}`) }
```
```vue
<!-- or a slot named group-<groupId> -->
<DataGrid ...><template #group-marks="{ headerName, collapsed }">★ {{ headerName }}</template></DataGrid>
```

## Row groups

```vue
<DataGrid :columns="columns" :rows="rows" group-by="class" default-groups-collapsed @group-toggle="(e) => console.log(e.key, e.expanded)">
  <!-- your own group header (optional) -->
  <template #group="{ label, count, expanded }">{{ expanded ? "▾" : "▸" }} <strong>{{ label }}</strong> · {{ count }} students</template>
</DataGrid>
```

Groups are made from the rows of the current page, in the order the rows have after sorting. Methods: `expandAllGroups()`, `collapseAllGroups()`.

## Summary row

```ts
const columns = [
  { field: "name", footer: "count" },                       // sum, avg, min, max or count
  { field: "marks.maths", type: "number", footer: "avg", footerFormatter: (n) => n.toFixed(1) },
  { field: "passed", footer: ({ values }) => `${values.filter(Boolean).length} passed` }, // your own
];
```

```vue
<DataGrid :columns="columns" :rows="rows" :footer-row="{ label: 'Class average', scope: 'filtered' }" />
```

`scope`: `"filtered"` (default, every row that matches the search and filters), `"page"`, or `"selected"` (all rows when none is selected).

## Cell selection, clipboard, undo, fill

All four are props that are off until you switch them on. `cell-selection` lets people click or shift-click/drag a block of cells and move with the arrow keys; `clipboard` and `fill` switch it on for you.

```vue
<!-- cell-selection: block selection + arrow keys, Home/End, PageUp/PageDown
     clipboard: Ctrl+C / Ctrl+X / Ctrl+V, Delete clears
     undo-redo: Ctrl+Z / Ctrl+Y; the number is how many steps to keep (true = 100)
     fill: drag the small square at the corner of the block; Ctrl+D fills down -->
<DataGrid
  v-model:rows="rows" :columns="columns" :get-row-id="(r) => r.id"
  editable cell-selection clipboard :undo-redo="100" fill
  @paste-cells="(e) => console.log(e.pasted, 'cells pasted,', e.rejected.length, 'refused')"
  @fill="(e) => console.log(e.filled, 'cells filled')"
/>
```

- **Clipboard** speaks tab-separated text, so you can copy from Excel or Google Sheets and paste here, and the other way round. Each pasted value goes through the column's `valueParser` and `validate`; cells that fail are skipped and reported by `validation-error`.
- **Undo** treats a paste, a fill or a Delete as *one* step, however many cells it changed. Undo and redo emit `update:rows` and `cell-edit` (with `source: "undo"` / `"redo"`), so your save code sees them like any other edit.
- **Fill** copies the top row of the block down (it does not make number series yet).
- Every `cell-edit` has a `source`: `"edit"`, `"paste"`, `"fill"`, `"clear"`, `"undo"` or `"redo"`, so you can tell where a change came from.

```vue
<script setup>
const grid = ref();
// your own undo buttons
</script>
<template>
  <button :disabled="!grid?.canUndo" @click="grid.undo()">Undo</button>
  <button :disabled="!grid?.canRedo" @click="grid.redo()">Redo</button>
  <DataGrid ref="grid" ... undo-redo clipboard />
</template>
```

## Charts

Turn on the `chart` prop and a **Chart** button appears in the toolbar. It opens a floating window built from the numeric columns (or from the selected cells' columns).

```vue
<!-- default settings -->
<DataGrid :columns="columns" :rows="rows" chart />
<!-- choose the first type, the types offered and the legend -->
<DataGrid ... :chart="{ defaultType: 'bar', types: ['bar', 'line', 'pie'], legend: 'bottom' }" />
<!-- no toolbar button: open it from code with grid.openChart() -->
<DataGrid ... :chart="{ toolbarButton: false }" ref="grid" />
```

```ts
grid.value.openChart({ type: "column", fields: ["marks.maths", "marks.english"], labelField: "name", rows: "filtered" });
grid.value.closeCharts();
```

`rows` is `"page"`, `"filtered"` (default), `"all"`, `"selected"`, or a list of row ids. Types: column, bar, line, area, stacked, pie, donut, scatter, radar.

In the window: drag the title bar to move, drag any edge or corner to resize, maximise, switch type, tick or untick series, change colours and legend in the options panel, click the title or an axis title to type your own, export **PNG**, **SVG** or **PDF**, or **Copy** the picture, **Undo/Redo** (each chart has its own history) and **Delete** removes the selected series or label. Charts follow the grid theme. Use `@chart-change` to save a chart's settings.

### Docked charts

A chart can sit *in the page*, under the rows, instead of floating. The **⬓** button on the chart docks it (and **⧉** floats it again); a docked chart can be made taller from its bottom edge.

```vue
<!-- every new chart starts docked -->
<DataGrid ... :chart="{ docked: true }" />
```
```ts
grid.value.openChart({ type: "pie", fields: ["marks.maths"], docked: true });
```

### Drag a column onto a chart

With a chart open, press on a column header and drag it onto the chart. Two zones appear on the chart: **names** (the column's text names each bar) and **add to the chart** (the column becomes another series; only columns of numbers can be series). The column keeps its place in the grid. Turn this off with `:chart="{ dragToChart: false }"`.

### PDF

The **PDF** button saves the chart as a one-page PDF. It needs **no PDF library**: the chart is drawn as a picture and written into the PDF by vue-gridix itself (so the chart is a picture in the PDF, not selectable text).

```vue
<!-- paper, orientation, a title above and a footer under the chart -->
<DataGrid ... :chart="{ pdf: { pageSize: 'a4', orientation: 'landscape', title: 'Term 3 marks', footer: 'Printed from the school system' } }" />
<!-- no PDF button -->
<DataGrid ... :chart="{ pdf: false }" />
```

`pageSize` is `"a4"` (default), `"letter"` or `"a3"`. When `title` is left out, the chart's own title is used.

## Right-click menu

`context-menu` adds a menu on cells and column headers. Items that cannot work are greyed out (nothing to undo) or left out (the feature is off).

```vue
<DataGrid ... context-menu clipboard :undo-redo="100" chart />
```

| Where | Items |
| --- | --- |
| A cell | Copy, Cut, Paste, Clear content (with `clipboard`); Undo, Redo (with `undo-redo`); Chart… (with `chart`) |
| A column header | Chart this column, Sort ascending / descending / clear, Fit column to content, Reset column widths and order |

Right-clicking a cell outside the selected block selects that cell first, like a spreadsheet. Paste from the menu asks the browser for permission to read the clipboard; Ctrl+V always works.

Change the menu with `contextMenuItems`: it gets where the click happened and the built-in items, and returns the items to show.

```vue
<script setup lang="ts">
import type { ContextMenuContext, ContextMenuItem } from "vue-gridix";

function menuItems(ctx: ContextMenuContext<Student>, defaults: ContextMenuItem[]): ContextMenuItem[] {
  if (ctx.area === "header") return defaults.filter((i) => i.id !== "reset-layout"); // remove one built-in item
  return [
    ...defaults,
    { id: "sep-mine", separator: true },
    { id: "email", label: `Email ${ctx.row?.name}`, onClick: () => sendMail(ctx.row) },
    { id: "remove", label: "Remove student", danger: true, onClick: () => remove(ctx.rowId!) },
  ];
}
</script>
<template><DataGrid ... context-menu :context-menu-items="menuItems" /></template>
```

Built-in ids: `copy`, `cut`, `paste`, `clear-content`, `undo`, `redo`, `chart`, `sort-asc`, `sort-desc`, `sort-clear`, `auto-size`, `reset-layout`. Menu keys: Up / Down / Home / End, Enter to pick, Esc to close.

## Looking after the layout

### Show and hide columns

```vue
<!-- a "Columns" button in the toolbar: tick the columns to show (the last visible one stays) -->
<DataGrid :columns="columns" :rows="rows" column-menu v-model:hidden-columns="hidden" @column-visibility-change="(e) => console.log(e.field, e.hidden)" />
```
```ts
{ field: "id", hideable: false }   // never listed in the menu: the user cannot hide it
{ field: "notes", hidden: true }   // starts hidden
```

### Remember the layout

```vue
<!-- saved in localStorage under this name: order, groups, widths, hidden columns, sort, filters, page size -->
<DataGrid state-key="marks-sheet" ... />
<!-- also remember the collapsed master headers and the search text -->
<DataGrid state-key="marks-sheet" :state-parts="['columnOrder', 'columnWidths', 'hiddenColumns', 'sort', 'collapsedGroups', 'search']" ... />
```

Give every grid its own `state-key`. Restoring happens right after the first draw, so server rendering is not affected.

```ts
// Save and restore yourself (to your server, say)
const saved = grid.value.getState();     // plain data, JSON safe
grid.value.setState(saved);              // only the parts you include change
grid.value.resetState();                 // forget the saved layout, go back to the defaults
```

## Look and feel

### Themes

`theme="midnight"` sets `data-rg-theme`. Built in: `aurora`, `brand`, `coffee`, `forest`, `graphite`, `lavender`, `midnight`, `ocean` and `sunset`. Make your own with the same CSS variables react-gridix uses:

```css
[data-rg-theme="school"] { --rg-primary: #0f766e; --rg-header-bg: #ccfbf1; --rg-row-hover: #f0fdfa; }
```

Other variables: `--rg-bg`, `--rg-border`, `--rg-header-text`, `--rg-selected-bg`, `--rg-popup-bg`, `--rg-danger`, `--rg-font`, `--rg-cell-padding`, `--rg-grid-radius`, `--rg-scrollbar-thumb`, `--rg-skeleton-a` and more (see `themes.css`).

### Rows and stripes

```vue
<DataGrid striped :stripe-colors="['#fff', '#f8fafc']" ... />
<DataGrid :row-class-name="(row) => (row.marks.maths < 50 ? 'failing' : '')" :row-style="(row) => (row.locked ? { opacity: 0.5 } : {})" ... />
```

```ts
{ field: "marks.maths", cellClassName: ({ value }) => (value < 50 ? "bad" : ""), cellStyle: ({ value }) => ({ color: value >= 80 ? "green" : undefined }) }
```

### Classes and styles for every part

`class` and `style` on `<DataGrid>` go to the outer box (Vue does that for you). For the parts inside, use `class-names` and `styles`: `root`, `toolbar`, `search`, `scroll`, `table`, `thead`, `headerRow`, `headerCell`, `tbody`, `row`, `cell`, `editor`, `empty`, `footer`, `summaryRow`, `summaryCell`.

```vue
<DataGrid ... :class-names="{ headerCell: 'uppercase', row: 'hover:bg-teal-50' }" :styles="{ toolbar: { padding: '12px' } }" />
```

### Tooltips

```ts
{ field: "name", tooltip: ({ value, row }) => `${value} (class ${row.class})`,        // text, or a node, or null for none
  headerTooltip: () => "The student's full name" }
```
```vue
<DataGrid ... tooltip-animation="pop" :tooltip-delay="200" tooltip-placement="top" />
```

Animations: `fade` (default), `pop`, `grow`, `zoom`, `blur`, `bounce`, `rotate`, `skew`, `flip-x`, `flip-y`, `slide-up`, `slide-down`, `slide-left`, `slide-right`, `none`.

### Loading

```vue
<!-- grey bars with a moving highlight instead of the rows -->
<DataGrid :loading="busy" :loading-rows="8" ... />
<!-- your own placeholder for one cell, or for the whole row -->
```
```ts
{ field: "name", skeleton: ({ rowIndex }) => h("span", { class: "my-bar", style: { width: 60 + (rowIndex % 3) * 15 + "%" } }) }
```
```vue
<DataGrid :loading="busy" :skeleton-row="({ rowIndex }) => h('em', `Loading row ${rowIndex + 1}…`)" ... />
```

### Sticky toolbar and header, scrollbars, toolbar and footer

```vue
<!-- the header stays at the top of the window while the PAGE scrolls (under a fixed 64px site header) -->
<DataGrid sticky-header sticky-toolbar :sticky-offset="64" ... />
<!-- or let the grid scroll inside: the header stays on its own -->
<DataGrid :max-height="420" scrollbar="auto" ... />
<!-- hide the built-in toolbar or pager and make your own -->
<DataGrid :show-toolbar="false" :show-footer="false" ... />
```

`scrollbar` is `"thin"` (default), `"auto"`, `"hidden"` or `"custom"` (style it yourself on `class-names.scroll`).

## Events

Every event the grid sends. `update:<name>` events are what `v-model:<name>` listens to.

| Event | Payload |
| --- | --- |
| `update:rows` | `rows: T[]` |
| `update:sort` | `sort: SortModel[]` |
| `update:filters` | `filters: Record<string, FilterValue>` |
| `update:selected` | `ids: (string \| number)[]` |
| `update:pageSize` | `size: number` |
| `update:page` | `page: number` |
| `cell-edit` | `event: CellEditEvent<T>` |
| `validation-error` | `event: ValidationErrorEvent<T>` |
| `update:columnOrder` | `order: string[]` |
| `update:search` | `text: string` |
| `update:hiddenColumns` | `fields: string[]` |
| `column-visibility-change` | `event: ColumnVisibilityEvent` |
| `update:columnGroups` | `groups: Record<string, string \| null>` |
| `update:collapsedGroups` | `groups: string[]` |
| `group-collapse` | `event: ColumnGroupCollapseEvent` |
| `column-resize` | `event: ColumnResizeEvent` |
| `group-toggle` | `event: GroupToggleEvent` |
| `copy-cells` | `event: CopyCellsEvent<T>` |
| `paste-cells` | `event: PasteCellsEvent<T>` |
| `fill` | `event: FillEvent<T>` |
| `cell-selection-change` | `block: CellBlock<T> \| null` |
| `chart-change` | `charts: ChartSpec[]` |
| `row-click` | `row: T, id: string \| number` |
| `selection-change` | `rows: T[]` |

```vue
<DataGrid ... @cell-edit="(e) => save(e.rowId, e.field, e.newValue)"
              @row-click="(row, id) => open(id)"
              @column-resize="(e) => (widths = e.widths)"
              @column-visibility-change="(e) => console.log(e.hiddenColumns)" />
```

`cell-edit` has a `source`: `"edit"`, `"paste"`, `"fill"`, `"clear"`, `"undo"` or `"redo"`, so you can tell where a change came from.

## Slots

```vue
<DataGrid :columns="columns" :rows="rows">
  <!-- your own cell: slot name is cell-<field> (dots stay: cell-marks.maths) -->
  <template #cell-name="{ value, row, rowIndex, column }"><strong>{{ value }}</strong></template>

  <!-- your own header -->
  <template #header-name="{ column, sortDirection }">★ {{ column.headerName }}</template>

  <!-- your own master header: group-<groupId> -->
  <template #group-marks="{ headerName, collapsed }">{{ headerName }}</template>

  <!-- your own group row (needs group-by) -->
  <template #group="{ label, count, expanded }">{{ label }} ({{ count }})</template>

  <!-- your own buttons in the toolbar, and your own empty message -->
  <template #toolbar><button>Add student</button></template>
  <template #empty>No students yet.</template>

  <!-- your own footer: the pager's state and the functions that move it -->
  <template #footer="{ page, pageCount, total, start, end, previous, next, first, last, goTo, setPageSize }">
    <button :disabled="page === 1" @click="previous">Previous</button> {{ page }} / {{ pageCount }}
    <button :disabled="page === pageCount" @click="next">Next</button>
  </template>
</DataGrid>
```

## Methods

Put a `ref` on the grid and call these from your own code. This is the Vue counterpart of react-gridix's `apiRef`.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { DataGrid } from "vue-gridix";
const grid = ref<InstanceType<typeof DataGrid> | null>(null);
</script>
<template><DataGrid ref="grid" ... /></template>
```

| Method | Does |
| --- | --- |
| `getRows(scope?)` | The rows as your own objects: `"filtered"` (default: every row matching the search and filters, in sort order), `"visible"` (the page) or `"selected"` |
| `getSelectedRows()` / `getSelectedRowIds()` | The selected row objects, or their ids |
| `selectAll()` / `clearSelection()` | Select every row matching the search and filters (needs `row-selection="multiple"`), or clear |
| `getCsv()` / `exportCsv(filename?)` | The CSV text, or a CSV download |
| `clearFilters()` / `clearSort()` / `goToPage(n)` | Remove filters and search, remove the sort, go to page `n` (from 1) |
| `undo()` / `redo()` | Undo and redo (need `undo-redo`); they return false when there is nothing to do |
| `canUndo` / `canRedo` | `true` or `false` (properties, not functions) |
| `fillDown()` | The same as Ctrl+D |
| `expandAllGroups()` / `collapseAllGroups()` | Open or close every row group (needs `group-by`) |
| `getColumnOrder()` / `setColumnOrder(fields \| null)` | The fields in their current order; set a new order, or `null` for the order of `columns` |
| `getColumnGroups()` | The group of every column (`null` = none) |
| `collapseColumnGroup(id)` / `expandColumnGroup(id)` / `getCollapsedColumnGroups()` | Collapse or expand a master header by its `groupId`, and read which ones are collapsed |
| `hideColumn(field)` / `showColumn(field)` / `hideColumns(fields)` / `showColumns(fields)` | Hide and show columns (the last visible one stays) |
| `autoSizeColumn(field)` / `autoSizeColumns()` | Fit one column, or every visible column, to its content |
| `resetColumns()` | Original widths, order, groups and collapsed state |
| `getState()` / `setState(partial)` / `resetState()` | The layout as data, apply a saved layout, or go back to the defaults |
| `openChart(request?)` / `closeCharts()` | Open a chart (returns its id), or close every chart |

```ts
// ---- read the data
const everything = grid.value!.getRows();                 // all rows matching search and filters, in sort order
const onScreen   = grid.value!.getRows("visible");        // the current page
const picked     = grid.value!.getRows("selected");

// ---- selection and pages
grid.value!.selectAll();
const ids = grid.value!.getSelectedRowIds();              // [3, 8, 12]
grid.value!.goToPage(2);

// ---- export
grid.value!.exportCsv("marks");                            // download marks.csv
const csv = grid.value!.getCsv();                          // keep the text: upload it, mail it ...
await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "text/csv" }, body: csv });

// ---- columns
grid.value!.hideColumns(["notes", "phone"]);
grid.value!.setColumnOrder(["name", "marks.maths", "marks.english"]);   // fields you leave out go last
grid.value!.autoSizeColumns();
grid.value!.collapseColumnGroup("marks");
grid.value!.resetColumns();

// ---- undo, charts, layout
if (grid.value!.canUndo) grid.value!.undo();
const id = grid.value!.openChart({ type: "bar", fields: ["marks.maths", "marks.english"], labelField: "name", rows: "filtered" });
const layout = grid.value!.getState();                     // save it, give it to setState() later
```

A complete toolbar of your own, driven by the grid:

```vue
<script setup lang="ts">
import { ref } from "vue";
import { DataGrid } from "vue-gridix";

const grid = ref<InstanceType<typeof DataGrid> | null>(null);
const rows = ref(/* ... */);
</script>

<template>
  <div class="bar">
    <button :disabled="!grid?.canUndo" @click="grid?.undo()">Undo</button>
    <button :disabled="!grid?.canRedo" @click="grid?.redo()">Redo</button>
    <button @click="grid?.exportCsv('students')">Export</button>
    <button @click="grid?.hideColumns(['notes'])">Hide notes</button>
    <button @click="grid?.resetState()">Reset layout</button>
  </div>
  <DataGrid ref="grid" v-model:rows="rows" :columns="columns" editable undo-redo state-key="students" />
</template>
```

## Keyboard

| Keys | Does |
| --- | --- |
| Enter, F2 | Edit the focused cell (when `editable`) |
| Enter (in the editor) | Save (and move down with `enter-moves-down`) |
| Escape | Cancel the edit, or close a popup |
| Arrow keys, Home, End, PageUp, PageDown | Move between cells (with `cell-selection`; switch off with `:keyboard-navigation="false"`) |
| Shift + arrow keys | Extend the selected block |
| Ctrl+C, Ctrl+X, Ctrl+V, Delete | Copy, cut, paste, clear (with `clipboard`) |
| Ctrl+Z, Ctrl+Y | Undo, redo (with `undo-redo`) |
| Ctrl+D | Fill down (with `fill`) |
| Enter or Space on a header | Sort the column |
| Alt + Shift + Left or Right arrow on a header | Move the column (when `reorderable`) |

## Types and helpers

```ts
import {
  DataGrid, GridCheckbox,
  getByPath, setByPath,                      // read and write "marks.maths" paths
  toCsv, downloadCsv, downloadBlob,          // CSV helpers
  formatDate, toISODate, parseISODate,       // dates
  ALL_CHART_TYPES, CHART_TYPE_LABEL, PALETTES, buildChartData,
} from "vue-gridix";
import type {
  ColumnDef, ColumnItem, ColumnGroupDef, CellParams, CellEditEvent, CellEditorParams,
  CustomFilter, SortModel, FilterValue, GridSlot, GridStatePart, TooltipAnimation,
  ChartOptions, ChartSpec, ContextMenuItem, ContextMenuContext,
} from "vue-gridix";
```

`GridCheckbox` is the checkbox the grid uses, for your own forms: `<GridCheckbox v-model="agree" variant="tick" />`.

## Differences from react-gridix

vue-gridix has the same markup and CSS and most of the features. What is not in vue-gridix yet:

- Adding and deleting rows (`createRow`, `addRow`, `deleteRows`), and dragging rows to move them.
- Expandable detail rows (`renderDetail`) and the `expandRow` / `collapseRow` methods.
- Export to Excel, JSON and table PDF, the Export menu, and `exportable` formats.
- Header menus (cut, copy, paste, clear, hide, delete column) and saved views.
- Server-side mode (`serverSide`, `loadRows`), `virtualize` and row animations.
- In-cell charts (`cellChart`).

Names that differ on purpose:

| react-gridix | vue-gridix |
| --- | --- |
| `apiRef` | a template `ref` on the grid |
| `onRowClick`, `onCellEdit` ... | `@row-click`, `@cell-edit` ... |
| `className`, `style` | plain Vue `class` and `style` |
| `page` counts from 0 | `v-model:page` counts from 1 (the number `update:page` sends) |
| `cellRenderer` returns JSX | returns a node from `h(...)`, or use a slot |
| `renderDetail`, `toolbar` as props with JSX | slots |

## Troubleshooting

- **The grid has no style.** Import the style sheet once: `import "vue-gridix/style.css"`.
- **Edits do not stay.** Use `v-model:rows="rows"` (or listen to `@update:rows`). Without it the grid keeps its own copy.
- **Rows without an `id` behave oddly.** Give every row a unique id with `:get-row-id="(r) => r.id"`.
- **A cell slot does not run.** The slot name is `cell-<field>` and keeps the dots: `#cell-marks.maths`.
- **Pinned columns jump.** Give pinned columns a `width`.
- **`grid.canUndo` is a function call error.** `canUndo` and `canRedo` are properties: `grid.canUndo`, not `grid.canUndo()`.
- **The filter popup shows the wrong colours.** Popups are drawn in `<body>`; pass `theme="..."` to the grid so the theme variables reach them.

## First run

This package was written without Vue installed, so the first thing to do is:

```bash
npm install
npm run typecheck   # vue-tsc
npm run dev         # the demo page in /demo
npm run build       # dist/ with ES + CJS files and types
```

If one of these prints an error, please report it: those are the first things to fix.

## Building the library

The charts are written in TSX, so building *this package* needs `@vitejs/plugin-vue-jsx` (already in `devDependencies`).
You do not need it in your own app: you only import the built `vue-gridix`.
