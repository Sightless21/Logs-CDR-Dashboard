"use client";

import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/kpi-card";

import {
  useStatsSummary,
  useStatsHourly,
  useStatsTrunk,
  useStatsDurationDistribution,
  useStatsPeakTrafficHours,
} from "@/hooks/useLogStats";
import { useLogs } from "@/hooks/useLogs";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Phone,
  PhoneOff,
  Activity,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { GetLogsParams } from "@/types/log";
import { useState } from "react";

const DEFAULT_FILTERS: GetLogsParams = {
  page: 1,
  limit: 20,
};

export default function AnalyticsPage() {
  const [filters, setFilters] = useState<GetLogsParams>();

  const { data: statsData, isLoading: statsLoading } = useStatsSummary(filters);

  const { data: hourlyData = [], isLoading: hourlyLoading } =
    useStatsHourly(filters);

  const { data: trunkStats = [], isLoading: trunkLoading } =
    useStatsTrunk(filters);

  const {
    data: DurationDistributionStats = [],
    isLoading: DurationDistributionLoading,
  } = useStatsDurationDistribution(filters);

  const { data: peakHoursData = [], isLoading: PeakTrafficHoursLoading } =
    useStatsPeakTrafficHours(filters);

  const avgDuration = Math.floor(statsData?.avgDuration ?? 0);
  const durationText = `${Math.floor(avgDuration / 60)}m ${avgDuration % 60}s`;

  const trunkChartData = trunkStats.map((item) => ({
    ...item,
    name: item.trunk,
  }));
  // Generate ASR trend data
  const asrTrend = hourlyData.map((h) => ({
    hour: h.hour,
    asr: h.calls > 0 ? Math.round((h.answered / h.calls) * 100) : 0,
    target: 70,
  }));

  // Generate duration distribution
  const durationBuckets = DurationDistributionStats;

  // Failure analysis by reason
  const failureData = [
    {
      reason: "No Answer",
      count: statsData?.noAnswer ?? 0,
      fill: "var(--color-warning)",
    },
    {
      reason: "Busy",
      count: statsData?.busy ?? 0,
      fill: "var(--color-info)",
    },
    {
      reason: "Failed",
      count: statsData?.failed ?? 0,
      fill: "var(--color-destructive)",
    },
  ];

  // console.log("LOG: ", peakHoursData);

  return (
    <div className="flex flex-col">
      <Header
        title="Analytics"
        subtitle="Call performance metrics and trends"
      />

      <div className="p-4 space-y-4">
        {/* KPI Row */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <KPICard
            title="Answer Seizure Ratio"
            value={`${statsData?.asr ?? 0}%`}
            subtitle="Target: 70%"
            icon={(statsData?.asr ?? 0) >= 70 ? TrendingUp : TrendingDown}
            variant={
              (statsData?.asr ?? 0) >= 70
                ? "success"
                : (statsData?.asr ?? 0) >= 50
                  ? "warning"
                  : "destructive"
            }
            trend={statsData?.trend}
          />
          <KPICard
            title="Avg Call Duration"
            value={durationText}
            subtitle="Answered calls only"
            icon={Clock}
            variant="info"
          />
          <KPICard
            title="Calls Per Hour"
            value={Math.round((statsData?.totalCalls ?? 0) / 24)}
            subtitle="24h average"
            icon={Phone}
          />
          <KPICard
            title="Failure Rate"
            value={`${Math.round(
              ((statsData?.failed ?? 0) /
                Math.max(statsData?.totalCalls ?? 1, 1)) *
                100,
            )}%`}
            subtitle={`${statsData?.failed ?? 0} failed calls`}
            icon={PhoneOff}
            variant="destructive"
          />
        </div>

        {/* ASR Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Activity className="h-4 w-4" />
              ASR Trend (Answer Seizure Ratio Today)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 pr-4 pb-4">
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <LineChart
                data={asrTrend}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                />
                <XAxis
                  dataKey="hour"
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 10,
                  }}
                  axisLine={{ stroke: "var(--color-border)" }}
                  interval={2}
                />
                <YAxis
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 10,
                  }}
                  axisLine={{ stroke: "var(--color-border)" }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius)",
                    color: "var(--color-popover-foreground)",
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line
                  type="monotone"
                  dataKey="asr"
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                  dot={false}
                  name="ASR %"
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="var(--color-success)"
                  strokeWidth={1}
                  strokeDasharray="5 5"
                  dot={false}
                  name="Target (70%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Duration Distribution */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <Clock className="h-4 w-4" />
                Call Duration Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pr-4 pb-4">
              <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <BarChart
                  // durationBuckets
                  data={durationBuckets}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-border)"
                  />
                  <XAxis
                    dataKey="range"
                    tick={{
                      fill: "var(--color-muted-foreground)",
                      fontSize: 10,
                    }}
                    axisLine={{ stroke: "var(--color-border)" }}
                  />
                  <YAxis
                    tick={{
                      fill: "var(--color-muted-foreground)",
                      fontSize: 10,
                    }}
                    axisLine={{ stroke: "var(--color-border)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "var(--radius)",
                      color: "var(--color-popover-foreground)",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="var(--color-chart-1)"
                    radius={[4, 4, 0, 0]}
                    name="Calls"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Failure Analysis */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <PhoneOff className="h-4 w-4" />
                Failure Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <PieChart>
                  <Pie
                    data={failureData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="count"
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {failureData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "var(--radius)",
                      color: "var(--color-popover-foreground)",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {failureData.map((item) => (
                  <div key={item.reason} className="flex items-center gap-1.5">
                    <div
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {item.reason}: {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trunk Performance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <BarChart3 className="h-4 w-4" />
              Trunk Performance Comparison
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 pr-4 pb-4">
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <BarChart
                data={trunkChartData.slice(0, 6)}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                />
                <XAxis
                  dataKey="name"
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 10,
                  }}
                  axisLine={{ stroke: "var(--color-border)" }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 10,
                  }}
                  axisLine={{ stroke: "var(--color-border)" }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 10,
                  }}
                  axisLine={{ stroke: "var(--color-border)" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius)",
                    color: "var(--color-popover-foreground)",
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar
                  yAxisId="left"
                  dataKey="totalCalls"
                  fill="var(--color-chart-2)"
                  name="Total Calls"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="left"
                  dataKey="answered"
                  fill="var(--color-success)"
                  name="Answered"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="asr"
                  stroke="var(--color-primary)"
                  name="ASR %"
                  strokeWidth={2}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Peak Hours Heatmap (simplified as table) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Peak Traffic Hours
            </CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="p-1 text-left text-muted-foreground">Day</th>
                    {Array.from({ length: 24 }, (_, i) => (
                      <th
                        key={i}
                        className="p-1 text-center text-muted-foreground"
                      >
                        {i.toString().padStart(2, "0")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {peakHoursData.map((row) => (
                    <tr key={row.day}>
                      <td className="p-1 font-medium">{row.day}</td>
                      {Array.from({ length: 24 }, (_, hour) => {
                        const value = row[`h${hour}`] as number;
                        return (
                          <td key={hour} className="p-0.5">
                            <div
                              className={cn(
                                "h-4 w-full rounded-sm",
                                value === 0 && "bg-muted/30",
                                value > 0 && value < 5 && "bg-primary/20",
                                value >= 5 && value < 10 && "bg-primary/40",
                                value >= 10 && value < 15 && "bg-primary/70",
                                value >= 15 && "bg-primary",
                              )}
                              title={`${row.day} ${hour}:00 - ${value} calls`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-end gap-2 mt-3">
              <span className="text-xs text-muted-foreground">Low</span>
              <div className="flex gap-0.5">
                <div className="h-3 w-6 rounded-sm bg-muted/30" />
                <div className="h-3 w-6 rounded-sm bg-primary/20" />
                <div className="h-3 w-6 rounded-sm bg-primary/40" />
                <div className="h-3 w-6 rounded-sm bg-primary/60" />
                <div className="h-3 w-6 rounded-sm bg-primary" />
              </div>
              <span className="text-xs text-muted-foreground">High</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
