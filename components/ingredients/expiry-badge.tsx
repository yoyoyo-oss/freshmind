import { Badge } from '@/components/ui/badge';
import { getExpiryInfo, STATUS_STYLES } from '@/lib/services/expiry-service';
import { cn } from '@/lib/utils/cn';

export function ExpiryBadge({ expiry, short, className }: { expiry: string; short?: boolean; className?: string }) {
  const info = getExpiryInfo(expiry);
  const s = STATUS_STYLES[info.status];
  return (
    <Badge className={cn(s.bg, s.text, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} />
      {short ? info.short : info.label}
    </Badge>
  );
}

export function PriorityBadge({ expiry }: { expiry: string }) {
  const info = getExpiryInfo(expiry);
  const tone = info.priority === 'High' ? 'danger' : info.priority === 'Medium' ? 'warn' : 'green';
  return <Badge tone={tone}>{info.priority} priority</Badge>;
}
