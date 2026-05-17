import { api } from "@/lib/api";
import { GetLogsParams } from "@/types/log";

export const getLogs = async (params?: GetLogsParams) => {
  const response = await api.get("/logs", {
    params,
  });

  return response.data;
};

export const getLogById = async (id: string) => {
  const response = await api.get(`/logs/${id}`);

  return response.data;
};

export const getStatsSummary = async (params?: GetLogsParams) => {
  const response = await api.get("/logs/stats/summary", {
    params,
  });

  return response.data;
};

export const getStatsDisposition = async (params?: GetLogsParams) => {
  const response = await api.get("/logs/stats/disposition", {
    params,
  });

  return response.data;
};

export const getStatsTrunk = async (params?: GetLogsParams) => {
  const response = await api.get("/logs/stats/trunk", {
    params,
  });

  return response.data;
};

export const getTruckMonitoring = async (params?: GetLogsParams) => {
  const response = await api.get("/logs/stats/monitor/trunk", {
    params,
  });

  return response.data;
};

export const getStatsHourly = async (params?: GetLogsParams) => {
  const response = await api.get("/logs/stats/hourly", {
    params,
  });

  return response.data;
};

export const getStatsDurationDistribution = async (params?: GetLogsParams) => {
  const response = await api.get("/logs/stats/duration-distribution", {
    params,
  });

  return response.data;
};

export const getStatsPeakTrafficHours = async (params?: GetLogsParams) => {
  const response = await api.get("/logs/stats/peak-traffic-hours", {
    params,
  });

  return response.data;
};
