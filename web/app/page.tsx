"use client";

import { Header } from "@/components/header";
import { KPICard } from "@/components/kpi-card";
import {
  CallVolumeChart,
  DispositionChart,
  TrunkUsageChart,
} from "@/components/charts";
import { RecentCallsFeed } from "@/components/recent-calls";
import { Phone, PhoneCall, PhoneOff, Clock, TrendingUp } from "lucide-react";
import {
  useStatsSummary,
  useStatsDisposition,
  useStatsTrunk,
  useStatsHourly,
} from "@/hooks/useLogStats";
import { useLogs } from "@/hooks/useLogs";

export default function DashboardPage() {
  const { data: logsData } = useLogs({ page: 1, limit: 20 });

  const { data: statsData } = useStatsSummary();
  const { data: dispositionData } = useStatsDisposition();
  const { data: trunkData } = useStatsTrunk();
  const { data: hourlyData } = useStatsHourly();

  const trunkChartData =
    trunkData?.map((t) => ({
      name: t.trunk,
      calls: t.totalCalls,
      answered: t.answered,
      failed: t.failed,
      asr: t.asr,
    })) || [];

  const dispositionChartData =
    dispositionData?.map((item) => ({
      name: item.disposition,
      value: item.total,
      fill:
        item.disposition === "ANSWERED"
          ? "var(--color-success)"
          : item.disposition === "FAILED"
            ? "var(--color-destructive)"
            : item.disposition === "NO ANSWER"
              ? "var(--color-warning)"
              : "var(--color-info)",
    })) || [];

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Dashboard" subtitle="Real-time telecom monitoring" />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
          <div className="grid grid-cols-2 gap-3 content-start">
            <KPICard
              title="Total Calls"
              value={statsData?.totalCalls || 0}
              subtitle="Today"
              icon={Phone}
              trend={statsData?.trend}
            />
            <KPICard
              title="Answered"
              value={statsData?.answered || 0}
              subtitle={`${statsData?.asr || 0}% ASR`}
              icon={PhoneCall}
              variant="success"
            />
            <KPICard
              title="Failed"
              value={statsData?.failed || 0}
              subtitle="Calls"
              icon={PhoneOff}
              variant="destructive"
            />
            <KPICard
              title="No Answer"
              value={statsData?.noAnswer || 0}
              subtitle="Calls"
              icon={PhoneOff}
              variant="warning"
            />
            <KPICard
              title="Avg Duration"
              value={`${statsData?.avgDuration || 0}s`}
              subtitle="Answered"
              icon={Clock}
              variant="info"
            />
          </div>

          <div className="min-h-[280px]">
            <CallVolumeChart data={hourlyData || []} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)]">
          <DispositionChart data={dispositionChartData || []} />
          <TrunkUsageChart data={trunkChartData || []} />

          <div className="flex flex-col gap-3 md:col-span-2 lg:col-span-1">
            <KPICard
              title="Total Minutes"
              value={statsData?.totalMinutes || 0}
              subtitle="Billable time"
              icon={TrendingUp}
              className="flex-1"
            />
            <div className="rounded-xl border bg-card p-4 flex-1 flex flex-col justify-center gap-1">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Quick Stats
              </p>
              <div className="mt-2 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ASR</span>
                  <span className="font-semibold tabular-nums">
                    {statsData?.asr || 0}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avg Duration</span>
                  <span className="font-semibold tabular-nums">
                    {statsData?.avgDuration || 0}s
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Failed Rate</span>
                  <span className="font-semibold tabular-nums text-destructive">
                    {statsData?.totalCalls
                      ? Math.round(
                          ((statsData.failed || 0) / statsData.totalCalls) *
                            100,
                        )
                      : 0}
                    %
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <RecentCallsFeed calls={logsData?.data || []} />
      </div>
    </div>
  );
}
