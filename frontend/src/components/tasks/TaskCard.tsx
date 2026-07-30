'use client';

/**
 * Task Card Component
 *
 * Displays task information in a card format.
 * Used in both boss and employee dashboards.
 * Shows file attachment indicators.
 */
import { Task } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskStatusBadge } from './TaskStatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { Calendar, Clock, User, Paperclip, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  showAssignee?: boolean;
  showCreator?: boolean;
  onClick?: () => void;
  className?: string;
}

export function TaskCard({
  task,
  showAssignee = false,
  showCreator = false,
  onClick,
  className = '',
}: TaskCardProps) {
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Not set';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Invalid date';
    }
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  // Count total files
  const totalFiles = (task.task_files?.length || 0) + (task.submission_files?.length || 0);

  return (
    <Card
      role="button"
      tabIndex={onClick ? 0 : undefined}
      aria-label={`Task: ${task.title}`}
      className={cn(
        'cursor-pointer transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        task.is_overdue && 'border-destructive/40 bg-destructive/5',
        className
      )}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-semibold line-clamp-1">
            {task.title}
          </CardTitle>
          <div className="flex items-center gap-2 shrink-0">
            <PriorityBadge priority={task.priority} />
            <TaskStatusBadge status={task.status} />
          </div>
        </div>
        {task.is_overdue && (
          <p className="text-xs text-destructive font-medium flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
            Overdue
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {task.description || 'No description provided.'}
        </p>

        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Due: {formatDate(task.due_date)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Created: {formatDate(task.created_at)}</span>
          </div>
          {totalFiles > 0 && (
            <div className="flex items-center gap-1 text-primary">
              <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{totalFiles} file{totalFiles > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        {(showAssignee || showCreator) && (
          <div className="flex items-center gap-3 pt-2 border-t">
            {showAssignee && task.assigned_to && (
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                  {task.assigned_to.avatar_url ? (
                    <img
                      src={task.assigned_to.avatar_url}
                      alt={task.assigned_to.username}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {getInitials(task.assigned_to.username)}
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {task.assigned_to.first_name || task.assigned_to.username}
                </span>
              </div>
            )}
            {showCreator && task.created_by && (
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                <span className="text-xs text-muted-foreground">
                  By: {task.created_by.first_name || task.created_by.username}
                </span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
