"use client";

import { useState } from "react";
import type { CDRRecord } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { StatusBadge, CallTypeBadge } from "@/components/status-badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Phone,
  ArrowRight,
  Clock,
  Server,
  Hash,
  Copy,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CallDetailDrawerProps {
  call: CDRRecord | null;
  open: boolean;
  onClose: () => void;
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(
        "h-5 w-5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity",
        copied && "opacity-100",
      )}
      onClick={handleCopy}
      title="Copy"
    >
      {copied ? (
        <Check className="h-3 w-3 text-green-500" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </Button>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
  copyable = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  copyable?: boolean;
}) {
  if (!value) return null;
  return (
    <div className="group flex items-center justify-between rounded-md bg-muted/30 p-2.5 gap-2">
      <span className="text-sm text-muted-foreground shrink-0">{label}</span>
      <div className="flex items-center gap-1 min-w-0">
        <span
          className={cn("text-xs truncate max-w-[200px]", mono && "font-mono")}
          title={value}
        >
          {value}
        </span>
        {copyable && <CopyButton value={value} />}
      </div>
    </div>
  );
}

export function CallDetailDrawer({
  call,
  open,
  onClose,
}: CallDetailDrawerProps) {
  if (!call) return null;

  // call.start / call.end are already ISO strings from the API
  const startDate = new Date(call.start);
  const endDate = new Date(call.end);

  const ringTimeSec = call.answer
    ? Math.max(
        0,
        Math.round(
          (new Date(call.answer).getTime() - startDate.getTime()) / 1000,
        ),
      )
    : null;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="space-y-1">
          <SheetTitle className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            Call Details
          </SheetTitle>
          <SheetDescription className="sr-only">
            Detailed call information
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 p-5">
          {/* ── Direction ── */}
          <div className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
            <div className="text-center group">
              <p className="text-xs text-muted-foreground">From</p>
              <div className="flex items-center gap-1 justify-center">
                <p className="text-lg font-bold font-mono">{call.src}</p>
                <CopyButton value={call.src} />
              </div>
              <p className="text-xs text-muted-foreground truncate max-w-[100px]">
                {call.caller_name || call.src_trunk_name || "-"}
              </p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
            <div className="text-center group">
              <p className="text-xs text-muted-foreground">To</p>
              <div className="flex items-center gap-1 justify-center">
                <p className="text-lg font-bold font-mono">{call.dst}</p>
                <CopyButton value={call.dst} />
              </div>
              <p className="text-xs text-muted-foreground">
                {call.dstanswer || call.dst_trunk_name || "-"}
              </p>
            </div>
          </div>

          {/* ── Status ── */}
          <div className="flex items-center justify-center gap-3">
            <StatusBadge disposition={call.disposition} />
            <CallTypeBadge type={call.userfield} />
          </div>

          <Separator />

          {/* ── Timing ── */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Clock className="h-4 w-4" />
              Timing
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-md bg-muted/30 p-2.5">
                <p className="text-xs text-muted-foreground">Start</p>
                <p className="font-mono text-xs tabular-nums">
                  {startDate.toLocaleString("th-TH")}
                </p>
              </div>
              <div className="rounded-md bg-muted/30 p-2.5">
                <p className="text-xs text-muted-foreground">End</p>
                <p className="font-mono text-xs tabular-nums">
                  {endDate.toLocaleString("th-TH")}
                </p>
              </div>
              <div className="rounded-md bg-muted/30 p-2.5">
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="font-mono text-xs tabular-nums">
                  {call.duration}s
                </p>
              </div>
              <div className="rounded-md bg-muted/30 p-2.5">
                <p className="text-xs text-muted-foreground">Billable</p>
                <p className="font-mono text-xs tabular-nums">
                  {call.billsec}s
                </p>
              </div>
              {ringTimeSec !== null && (
                <div className="rounded-md bg-muted/30 p-2.5 col-span-2">
                  <p className="text-xs text-muted-foreground">Ring Time</p>
                  <p className="font-mono text-xs tabular-nums">
                    {ringTimeSec}s{" "}
                    <span className="text-muted-foreground">
                      (answered after {ringTimeSec}s)
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* ── Routing ── */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Server className="h-4 w-4" />
              Routing
            </h3>
            <div className="space-y-2">
              <DetailRow
                label="Src Trunk"
                value={call.src_trunk_name || "-"}
                mono
              />
              <DetailRow
                label="Dst Trunk"
                value={call.dst_trunk_name || "-"}
                mono
              />
              <DetailRow label="Context" value={call.dcontext} mono />
              <DetailRow label="PBX IP" value={call.pbx_ip} mono copyable />
            </div>
          </div>

          <Separator />

          {/* ── Technical ── */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Hash className="h-4 w-4" />
              Technical
            </h3>
            <div className="space-y-2">
              <DetailRow
                label="Unique ID"
                value={call.uniqueid}
                mono
                copyable
              />
              <DetailRow label="Account ID" value={call.AcctId} mono />
              <DetailRow label="Channel" value={call.channel} mono copyable />
              <DetailRow
                label="Dst Channel"
                value={call.dstchannel}
                mono
                copyable
              />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
