import { useMemo, useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef as TanstackColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, ChevronsUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Skeleton } from "./Skeleton";
import { EmptyState } from "./EmptyState";

export interface TableColumn<T> {
  key: string;
  header: string;
  accessor?: (row: T) => unknown;
  render?: (value: unknown, row: T) => ReactNode;
  isId?: boolean;
  linkTo?: (row: T) => string;
  mono?: boolean;
  width?: number;
}

export interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  pageSize?: number;
  emptyState?: ReactNode;
  getRowId?: (row: T) => string;
  rowActions?: (row: T) => ReactNode;
}

const PAGE_SIZE = 25;

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading,
  pageSize = PAGE_SIZE,
  emptyState,
  rowActions,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const tColumns = useMemo<TanstackColumnDef<T>[]>(() => {
    const cols: TanstackColumnDef<T>[] = columns.map((col) => ({
      id: col.key,
      accessorFn: (row) =>
        col.accessor ? col.accessor(row) : (row as Record<string, unknown>)[col.key],
      header: col.header,
      cell: (ctx) => {
        const value = ctx.getValue();
        const content = col.render
          ? col.render(value, ctx.row.original)
          : value === null || value === undefined || value === ""
            ? "—"
            : String(value);
        if (col.linkTo) {
          return (
            <Link
              to={col.linkTo(ctx.row.original)}
              className="font-semibold text-link hover:underline"
            >
              {content}
            </Link>
          );
        }
        return (
          <span className={cn(col.mono && "font-mono text-[12px] text-textMuted")}>
            {content}
          </span>
        );
      },
      size: col.width,
    }));
    if (rowActions) {
      cols.push({
        id: "__actions",
        header: "",
        enableSorting: false,
        cell: (ctx) => (
          <div className="flex justify-end">{rowActions(ctx.row.original)}</div>
        ),
      });
    }
    return cols;
  }, [columns, rowActions]);

  const table = useReactTable({
    data,
    columns: tColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  if (loading) {
    return (
      <div className="overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface2">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className="bg-surface2 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-textMuted"
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }).map((_, r) => (
              <tr key={r} className="border-b border-divider">
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-2.5">
                    <Skeleton className="h-3.5 w-3/4" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (data.length === 0) {
    return <>{emptyState ?? <EmptyState />}</>;
  }

  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = table.getPageCount();

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-border bg-surface2">
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      style={{ width: header.getSize() ? header.getSize() : undefined }}
                      className="bg-surface2 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-textMuted"
                    >
                      {canSort ? (
                        <button
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-text"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {sorted === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : sorted === "desc" ? (
                            <ChevronDown className="h-3 w-3" />
                          ) : (
                            <ChevronsUpDown className="h-3 w-3 opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-divider transition-colors hover:bg-surface3"
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className="px-4 py-2 align-middle text-[13px] text-text"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between border-t border-divider px-4 py-2 text-[13px] text-textMuted">
          <span>
            {pageIndex * pageSize + 1}–
            {Math.min((pageIndex + 1) * pageSize, data.length)} of {data.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="rounded p-1 hover:bg-surface3 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-1">
              {pageIndex + 1} / {pageCount}
            </span>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="rounded p-1 hover:bg-surface3 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
