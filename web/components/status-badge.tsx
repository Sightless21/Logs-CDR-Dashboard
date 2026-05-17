import type { CDRRecord } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
  disposition: CDRRecord['disposition'];
  className?: string;
}

export function StatusBadge({ disposition, className }: StatusBadgeProps) {
  const variants: Record<CDRRecord['disposition'], { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className: string }> = {
    ANSWERED: { 
      label: 'Answered', 
      variant: 'default',
      className: 'bg-success/20 text-success hover:bg-success/30 border-success/30' 
    },
    'NO ANSWER': { 
      label: 'No Answer', 
      variant: 'secondary',
      className: 'bg-warning/20 text-warning hover:bg-warning/30 border-warning/30' 
    },
    BUSY: { 
      label: 'Busy', 
      variant: 'secondary',
      className: 'bg-info/20 text-info hover:bg-info/30 border-info/30' 
    },
    FAILED: { 
      label: 'Failed', 
      variant: 'destructive',
      className: 'bg-destructive/20 text-destructive hover:bg-destructive/30 border-destructive/30' 
    },
  };

  const config = variants[disposition];

  return (
    <Badge 
      variant="outline" 
      className={cn('border font-medium text-[10px]', config.className, className)}
    >
      {config.label}
    </Badge>
  );
}

interface CallTypeBadgeProps {
  type: CDRRecord['userfield'];
  className?: string;
}

export function CallTypeBadge({ type, className }: CallTypeBadgeProps) {
  const variants: Record<CDRRecord['userfield'], string> = {
    Outbound: 'bg-accent/50 text-accent-foreground border-accent',
    External: 'bg-primary/20 text-primary border-primary/30',
    Internal: 'bg-muted text-muted-foreground border-muted',
  };

  return (
    <Badge 
      variant="outline" 
      className={cn('border font-medium text-[10px]', variants[type], className)}
    >
      {type}
    </Badge>
  );
}
