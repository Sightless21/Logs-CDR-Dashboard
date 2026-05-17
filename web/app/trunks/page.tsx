"use client";

import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTruckMonitoring } from "@/hooks/useLogStats";
import {
  Network,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import type { GetLogsParams } from "@/types/log";

export default function TrunksPage() {
  const [filters, setFilters] = useState<GetLogsParams>();

  const { data: trunkMonitoringDataRaw, isLoading: trunkLoading } =
    useTruckMonitoring(filters);

  const trunkMonitoringData = trunkMonitoringDataRaw?.data ?? [];
  const summary = trunkMonitoringDataRaw?.summary;

  return (
    <div className="flex flex-col">
      <Header
        title="Trunk Management"
        subtitle="Monitor and manage SIP trunks"
      />

      <div className="p-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-muted p-2">
                  <Network className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{summary?.total ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">Total Trunks</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-success/10 border-success/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-success/20 p-2">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-success">
                    {summary?.healthy ?? "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">Healthy</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-warning/10 border-warning/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-warning/20 p-2">
                  <AlertTriangle className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-warning">
                    {summary?.degraded ?? "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">Degraded</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-destructive/10 border-destructive/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-destructive/20 p-2">
                  <XCircle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-destructive">
                    {summary?.critical ?? "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">Critical</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trunk Table */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">
                Trunk Overview
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={() => setFilters((f) => ({ ...f }))}
              >
                <RefreshCw className="mr-2 h-3 w-3" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {trunkLoading ? (
              <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
                Loading...
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs">Trunk Name</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs">Type</TableHead>
                    <TableHead className="text-xs">Total Calls</TableHead>
                    <TableHead className="text-xs">ASR</TableHead>
                    <TableHead className="text-xs">Failure Rate</TableHead>
                    <TableHead className="text-xs">Avg Duration</TableHead>
                    <TableHead className="text-xs">Total Minutes</TableHead>
                    <TableHead className="text-xs">Last Active</TableHead>
                    <TableHead className="text-xs w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trunkMonitoringData.map((trunk) => (
                    <TableRow
                      key={trunk.name}
                      className="cursor-pointer hover:bg-muted/30"
                    >
                      <TableCell className="font-medium text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              "h-2 w-2 rounded-full",
                              trunk.status === "healthy" && "bg-success",
                              trunk.status === "degraded" && "bg-warning",
                              trunk.status === "critical" && "bg-destructive",
                            )}
                          />
                          {trunk.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px]",
                            trunk.status === "healthy" &&
                              "border-success/30 bg-success/10 text-success",
                            trunk.status === "degraded" &&
                              "border-warning/30 bg-warning/10 text-warning",
                            trunk.status === "critical" &&
                              "border-destructive/30 bg-destructive/10 text-destructive",
                          )}
                        >
                          {trunk.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {trunk.type}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs">
                          <span className="font-medium">
                            {trunk.totalCalls}
                          </span>
                          <span className="text-muted-foreground ml-1">
                            ({trunk.answered} ans)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              "text-xs font-medium",
                              trunk.asr >= 70 && "text-success",
                              trunk.asr >= 50 &&
                                trunk.asr < 70 &&
                                "text-warning",
                              trunk.asr < 50 && "text-destructive",
                            )}
                          >
                            {trunk.asr}%
                          </span>
                          {trunk.asr >= 70 ? (
                            <TrendingUp className="h-3 w-3 text-success" />
                          ) : (
                            <TrendingDown className="h-3 w-3 text-destructive" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {trunk.failureRate}%
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {trunk.avgDuration}s
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {trunk.totalMinutes} min
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {trunk.lastActive
                          ? new Date(trunk.lastActive).toLocaleString("th-TH", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Trunk Details Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trunkMonitoringData.slice(0, 6).map((trunk) => (
            <Card
              key={trunk.name}
              className={cn(
                "border-l-4",
                trunk.status === "healthy" && "border-l-success",
                trunk.status === "degraded" && "border-l-warning",
                trunk.status === "critical" && "border-l-destructive",
              )}
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-sm font-medium">
                  <span>{trunk.name}</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px]",
                      trunk.status === "healthy" &&
                        "border-success/30 bg-success/10 text-success",
                      trunk.status === "degraded" &&
                        "border-warning/30 bg-warning/10 text-warning",
                      trunk.status === "critical" &&
                        "border-destructive/30 bg-destructive/10 text-destructive",
                    )}
                  >
                    {trunk.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-md bg-muted/30 p-2">
                    <p className="text-muted-foreground">Total Calls</p>
                    <p className="font-bold">{trunk.totalCalls}</p>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <p className="text-muted-foreground">Answered</p>
                    <p className="font-bold text-success">{trunk.answered}</p>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <p className="text-muted-foreground">Failed</p>
                    <p className="font-bold text-destructive">{trunk.failed}</p>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <p className="text-muted-foreground">ASR</p>
                    <p
                      className={cn(
                        "font-bold",
                        trunk.asr >= 70 && "text-success",
                        trunk.asr >= 50 && trunk.asr < 70 && "text-warning",
                        trunk.asr < 50 && "text-destructive",
                      )}
                    >
                      {trunk.asr}%
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <p className="text-muted-foreground">Failure Rate</p>
                    <p className="font-bold text-destructive">
                      {trunk.failureRate}%
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/30 p-2">
                    <p className="text-muted-foreground">Avg Duration</p>
                    <p className="font-bold">{trunk.avgDuration}s</p>
                  </div>
                </div>
                <div className="flex justify-between text-xs pt-2 border-t border-border">
                  <span className="text-muted-foreground">
                    Provider: {trunk.provider}
                  </span>
                  <span className="text-muted-foreground">{trunk.type}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Last active:{" "}
                  {trunk.lastActive
                    ? new Date(trunk.lastActive).toLocaleString("th-TH", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })
                    : "—"}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
