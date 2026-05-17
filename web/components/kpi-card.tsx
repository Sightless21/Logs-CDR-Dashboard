"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "success" | "warning" | "destructive" | "info";
  className?: string;
}

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = "default",
  className,
}: KPICardProps) {
  const valueVariants = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
    info: "text-info",
  };

  const iconVariants = {
    default: "bg-muted text-muted-foreground",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    destructive: "bg-destructive/10 text-destructive",
    info: "bg-info/10 text-info",
  };

  return (
    <Card className={cn("bg-card", className)}>
      <CardContent className="p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <p
            className={cn(
              "text-[26px] font-medium leading-none tracking-tight",
              valueVariants[variant],
            )}
          >
            {value}
          </p>
          <div
            className={cn(
              "rounded-md p-1.5 w-fit shrink-0",
              iconVariants[variant],
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50">
          <p className="text-xs font-medium text-muted-foreground truncate">
            {title}
          </p>

          {trend ? (
            <span
              className={cn(
                "text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0",
                trend.isPositive
                  ? "bg-success/10 text-success"
                  : "bg-destructive/10 text-destructive",
              )}
            >
              {trend.isPositive ? "+" : ""}
              {trend.value}%
            </span>
          ) : subtitle ? (
            <p className="text-[11px] text-muted-foreground/60 shrink-0 truncate">
              {subtitle}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
