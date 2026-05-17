import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getLogs } from "@/services/log.service";
import { GetLogsParams } from "@/types/log";

export const useLogs = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["logs", filters],
    queryFn: () => getLogs(filters),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
};
