"use client";

import { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { type DateRange } from "react-day-picker";
import { endOfDay, startOfDay } from "date-fns";
import type { CDRRecord } from "@/lib/types";
import type { GetLogsParams } from "@/types/log";
import { StatusBadge, CallTypeBadge } from "@/components/status-badge";
import { DatePickerWithRange } from "@/components/date-range-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  X,
  Filter,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CDRTableProps {
  data: CDRRecord[];
  isLoading: boolean;
  isFetching: boolean;
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  filters: GetLogsParams;
  onFiltersChange: (patch: Partial<GetLogsParams>) => void;
  onRowClick?: (record: CDRRecord) => void;
}

function getRingTime(record: CDRRecord): number | null {
  if (!record.answer) return null;
  const diff =
    new Date(record.answer).getTime() - new Date(record.start).getTime();
  return Math.max(0, Math.round(diff / 1000));
}

export function CDRTable({
  data,
  isLoading,
  isFetching,
  total,
  totalPages,
  currentPage,
  pageSize,
  filters,
  onFiltersChange,
  onRowClick,
}: CDRTableProps) {
  const sorting: SortingState = [{ id: "start", desc: true }];

  // Convert from/to strings → DateRange for the picker
  const dateRange: DateRange | undefined =
    filters.from || filters.to
      ? {
          from: filters.from ? new Date(filters.from) : undefined,
          to: filters.to ? new Date(filters.to) : undefined,
        }
      : undefined;

  const handleDateRangeChange = (range: DateRange | undefined) => {
    onFiltersChange({
      from: range?.from ? startOfDay(range.from).toISOString() : undefined,
      to: range?.to ? endOfDay(range.to).toISOString() : undefined,
    });
  };

  const columns: ColumnDef<CDRRecord>[] = useMemo(
    () => [
      {
        accessorKey: "start",
        header: "Time",
        cell: ({ row }) => {
          const date = new Date(row.getValue<string>("start"));
          return (
            <div className="text-xs tabular-nums">
              <div className="font-medium">
                {date.toLocaleDateString("th-TH", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "2-digit",
                })}
              </div>
              <div className="text-muted-foreground">
                {date.toLocaleTimeString("th-TH", { hour12: false })}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "src",
        header: "Source",
        cell: ({ row }) => {
          const sub =
            row.original.caller_name || row.original.src_trunk_name || null;
          return (
            <div className="text-xs">
              <div className="font-medium font-mono">
                {row.getValue<string>("src")}
              </div>
              {sub && (
                <div className="text-muted-foreground truncate max-w-[110px]">
                  {sub}
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "dst",
        header: "Destination",
        cell: ({ row }) => {
          const dstTrunk = row.original.dst_trunk_name;
          return (
            <div className="text-xs">
              <div className="font-medium font-mono">
                {row.getValue<string>("dst")}
              </div>
              {dstTrunk && (
                <div className="text-muted-foreground">{dstTrunk}</div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "disposition",
        header: "Status",
        cell: ({ row }) => (
          <StatusBadge
            disposition={row.getValue<CDRRecord["disposition"]>("disposition")}
          />
        ),
      },
      {
        accessorKey: "userfield",
        header: "Type",
        cell: ({ row }) => (
          <CallTypeBadge
            type={row.getValue<CDRRecord["userfield"]>("userfield")}
          />
        ),
      },
      {
        accessorKey: "duration",
        header: "Duration",
        cell: ({ row }) => {
          const duration = row.getValue<number>("duration");
          const billsec = row.original.billsec;
          const ring = getRingTime(row.original);
          return (
            <div className="text-xs font-mono tabular-nums">
              <div>{duration}s</div>
              <div className="text-muted-foreground">{billsec}s billed</div>
              {ring !== null && (
                <div className="text-muted-foreground/60">{ring}s ring</div>
              )}
            </div>
          );
        },
      },
      {
        id: "trunk",
        header: "Trunk",
        cell: ({ row }) => {
          const src = row.original.src_trunk_name;
          const dst = row.original.dst_trunk_name;
          if (!src && !dst)
            return <span className="text-xs text-muted-foreground">-</span>;
          return (
            <div className="text-xs font-mono">
              {src && <div className="text-muted-foreground">{src} →</div>}
              {dst && <div>{dst}</div>}
            </div>
          );
        },
      },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    pageCount: totalPages,
    state: {
      sorting,
      pagination: { pageIndex: currentPage - 1, pageSize },
    },
  });

  const hasFilters =
    !!filters.search ||
    !!filters.disposition ||
    !!filters.userfield ||
    !!filters.from ||
    !!filters.to;

  const clearFilters = () =>
    onFiltersChange({
      search: undefined,
      disposition: undefined,
      userfield: undefined,
      from: undefined,
      to: undefined,
    });

  const rowStart = (currentPage - 1) * pageSize + 1;
  const rowEnd = Math.min(currentPage * pageSize, total);

  return (
    <div className="space-y-3">
      {/* ── Filters ── */}
      <div className="rounded-lg border border-border bg-card p-3 space-y-2">
        {/* Row 1: search + status + type + clear */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search src, dst, caller…"
              value={filters.search ?? ""}
              onChange={(e) =>
                onFiltersChange({ search: e.target.value || undefined })
              }
              className="h-8 bg-background pl-8 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />

            <Select
              value={filters.disposition ?? "all"}
              onValueChange={(v) =>
                onFiltersChange({ disposition: v === "all" ? undefined : v })
              }
            >
              <SelectTrigger className="h-8 w-[130px] text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ANSWERED">Answered</SelectItem>
                <SelectItem value="NO ANSWER">No Answer</SelectItem>
                <SelectItem value="BUSY">Busy</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.userfield ?? "all"}
              onValueChange={(v) =>
                onFiltersChange({ userfield: v === "all" ? undefined : v })
              }
            >
              <SelectTrigger className="h-8 w-[120px] text-xs">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Outbound">Outbound</SelectItem>
                <SelectItem value="External">External</SelectItem>
                <SelectItem value="Internal">Internal</SelectItem>
              </SelectContent>
            </Select>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-8 text-xs"
              >
                <X className="mr-1 h-3 w-3" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Row 2: date range picker */}
        <DatePickerWithRange
          value={dateRange}
          onChange={handleDateRangeChange}
          placeholder="Filter by date range"
        />
      </div>

      {/* ── Table ── */}
      <div
        className={cn(
          "rounded-lg border border-border bg-card transition-opacity duration-150",
          isFetching && !isLoading && "opacity-60",
        )}
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="hover:bg-transparent">
                {hg.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="h-9 text-xs font-medium"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center"
                >
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-sm">Loading calls…</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    "transition-colors",
                    onRowClick && "cursor-pointer hover:bg-muted/50",
                  )}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center"
                >
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Search className="h-6 w-6 opacity-40" />
                    <p className="text-sm">
                      No calls match the current filters
                    </p>
                    {hasFilters && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearFilters}
                        className="mt-1 text-xs"
                      >
                        <X className="mr-1 h-3 w-3" />
                        Clear filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Pagination ── */}
      <div className="flex items-center justify-between px-1">
        <div className="text-xs text-muted-foreground">
          {total > 0 ? (
            <>
              Showing{" "}
              <span className="font-medium tabular-nums">
                {rowStart}–{rowEnd}
              </span>{" "}
              of{" "}
              <span className="font-medium tabular-nums">
                {total.toLocaleString()}
              </span>{" "}
              calls
            </>
          ) : (
            "No calls"
          )}
          {isFetching && !isLoading && (
            <Loader2 className="ml-2 inline h-3 w-3 animate-spin" />
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => onFiltersChange({ page: 1 })}
            disabled={currentPage <= 1 || isFetching}
          >
            <ChevronsLeft className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => onFiltersChange({ page: currentPage - 1 })}
            disabled={currentPage <= 1 || isFetching}
          >
            <ChevronLeft className="h-3 w-3" />
          </Button>
          <span className="px-2 text-xs text-muted-foreground tabular-nums">
            {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => onFiltersChange({ page: currentPage + 1 })}
            disabled={currentPage >= totalPages || isFetching}
          >
            <ChevronRight className="h-3 w-3" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => onFiltersChange({ page: totalPages })}
            disabled={currentPage >= totalPages || isFetching}
          >
            <ChevronsRight className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
