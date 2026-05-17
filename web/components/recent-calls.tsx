'use client';

import type { CDRRecord } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge, CallTypeBadge } from '@/components/status-badge';
import { formatDistanceToNow } from 'date-fns';
import { ArrowUpRight, ArrowDownLeft, Phone } from 'lucide-react';

interface RecentCallsFeedProps {
  calls: CDRRecord[];
}

export function RecentCallsFeed({ calls }: RecentCallsFeedProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Recent Calls</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[400px] overflow-y-auto">
          {calls.slice(0, 15).map((call) => (
            <div
              key={call._id}
              className="flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-0 hover:bg-muted/30 transition-colors"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                {call.userfield === 'Outbound' ? (
                  <ArrowUpRight className="h-4 w-4 text-primary" />
                ) : call.userfield === 'External' ? (
                  <ArrowDownLeft className="h-4 w-4 text-info" />
                ) : (
                  <Phone className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium truncate">{call.src}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="text-sm truncate">{call.dst}</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground">
                    {call.dst_trunk_name || 'Unknown'}
                  </span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(call.start.replace(' ', 'T')), { addSuffix: true })}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge disposition={call.disposition} />
                <span className="text-xs text-muted-foreground">
                  {call.billsec}s
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
