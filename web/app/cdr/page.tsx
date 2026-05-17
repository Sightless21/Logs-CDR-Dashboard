"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/header";
import { CDRTable } from "@/components/cdr-table";
import { CallDetailDrawer } from "@/components/call-detail-drawer";
import { useLogs } from "@/hooks/useLogs";
import type { GetLogsParams } from "@/types/log";
import type { CDRRecord } from "@/lib/types";

const DEFAULT_FILTERS: GetLogsParams = {
  page: 1,
  limit: 20,
};

export default function CDRExplorerPage() {
  const [selectedCall, setSelectedCall] = useState<CDRRecord | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filters, setFilters] = useState<GetLogsParams>(DEFAULT_FILTERS);

  const { data: response, isLoading, isFetching } = useLogs(filters);

  const data = response?.data ?? [];
  const total = response?.pagination?.total ?? 0;
  const totalPages = response?.pagination?.totalPages ?? 1;
  const currentPage = response?.pagination?.page ?? 1;

  const handleFiltersChange = useCallback((patch: Partial<GetLogsParams>) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      // Reset to page 1 whenever anything other than page itself changes
      page: "page" in patch ? (patch.page ?? 1) : 1,
    }));
  }, []);

  const handleRowClick = (record: CDRRecord) => {
    setSelectedCall(record);
    setDrawerOpen(true);
  };

  const subtitle = isLoading
    ? "Loading…"
    : isFetching
      ? `${total.toLocaleString()} records (refreshing…)`
      : `${total.toLocaleString()} records`;

  return (
    <div className="flex flex-col">
      <Header title="CDR Explorer" subtitle={subtitle} />

      <div className="p-4">
        <CDRTable
          data={data}
          isLoading={isLoading}
          isFetching={isFetching}
          total={total}
          totalPages={totalPages}
          currentPage={currentPage}
          pageSize={filters.limit ?? 20}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onRowClick={handleRowClick}
        />
      </div>

      <CallDetailDrawer
        call={selectedCall}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
