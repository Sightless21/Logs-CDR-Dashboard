import { useQuery } from "@tanstack/react-query";

import {
  getStatsSummary,
  getStatsDisposition,
  getStatsTrunk,
  getTruckMonitoring,
  getStatsHourly,
  getStatsDurationDistribution,
  getStatsPeakTrafficHours,
} from "@/services/log.service";

import { GetLogsParams } from "@/types/log";

export const useStatsSummary = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["stats-summary", filters],
    queryFn: () => getStatsSummary(filters),
  });
};

export const useStatsDisposition = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["stats-disposition", filters],
    queryFn: () => getStatsDisposition(filters),
  });
};

export const useStatsTrunk = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["stats-trunk", filters],
    queryFn: () => getStatsTrunk(filters),
  });
};

export const useTruckMonitoring = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["truck-monitoring", filters],
    queryFn: () => getTruckMonitoring(filters),
  });
};

export const useStatsHourly = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["stats-hourly", filters],
    queryFn: () => getStatsHourly(filters),
  });
};

export const useStatsDurationDistribution = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["stats-durationDistribution", filters],
    queryFn: () => getStatsDurationDistribution(filters),
  });
};

export const useStatsPeakTrafficHours = (filters?: GetLogsParams) => {
  return useQuery({
    queryKey: ["stats-peakTrafficHours", filters],
    queryFn: () => getStatsPeakTrafficHours(filters),
  });
};
