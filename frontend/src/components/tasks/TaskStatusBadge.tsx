'use client';

/**
 * Task Status Badge Component
 *
 * Displays task status with appropriate color coding and Lucide icons.
 * No emojis — follows ui-ux-pro-max icon discipline.
 */
import { Badge } from '@/components/ui/badge';
import { Task } from '@/lib/api';
import { Clock, Loader2, Send, CheckCircle2 } from 'lucide-react';

interface TaskStatusBadgeProps {
  status: Task['status'];
  showLabel?: boolean;
}

const statusConfig = {
  pending: {
    variant: 'pending' as const,
    label: 'Pending',
    icon: Clock,
  },
  in_progress: {
    variant: 'in_progress' as const,
    label: 'In Progress',
    icon: Loader2,
  },
  submitted: {
    variant: 'submitted' as const,
    label: 'Submitted',
    icon: Send,
  },
  completed: {
    variant: 'completed' as const,
    label: 'Completed',
    icon: CheckCircle2,
  },
};

export function TaskStatusBadge({ status, showLabel = true }: TaskStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
      <Icon className={`w-3 h-3 ${status === 'in_progress' ? 'animate-spin' : ''}`} aria-hidden="true" />
      {showLabel && <span>{config.label}</span>}
    </Badge>
  );
}
