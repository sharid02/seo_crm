'use client';

/**
 * Priority Badge Component
 *
 * Displays task priority with color-coded badge and Lucide icons.
 * No emojis — follows ui-ux-pro-max icon discipline.
 */
import { Badge } from '@/components/ui/badge';
import { ArrowDown, Minus, ArrowUp, Flame } from 'lucide-react';

interface PriorityBadgeProps {
  priority: 'low' | 'medium' | 'high' | 'urgent';
  className?: string;
}

const variants: Record<string, { label: string; color: string; icon: typeof ArrowDown }> = {
  low: {
    label: 'Low',
    color: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    icon: ArrowDown,
  },
  medium: {
    label: 'Medium',
    color: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    icon: Minus,
  },
  high: {
    label: 'High',
    color: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
    icon: ArrowUp,
  },
  urgent: {
    label: 'Urgent',
    color: 'bg-red-100 text-red-700 hover:bg-red-200 border-red-300',
    icon: Flame,
  },
};

export function PriorityBadge({ priority, className = '' }: PriorityBadgeProps) {
  const config = variants[priority] || variants.medium;
  const Icon = config.icon;

  return (
    <Badge
      className={`${config.color} font-medium text-xs gap-1 ${className}`}
      variant="outline"
    >
      <Icon className="w-3 h-3" aria-hidden="true" />
      {config.label}
    </Badge>
  );
}
