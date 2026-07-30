'use client';

/**
 * Employee Dashboard Component
 *
 * Main dashboard for employee users to view and manage assigned tasks.
 */
import { useEffect, useState } from 'react';
import {
  getEmployeeDashboard,
  getEmployeeTasks,
  startTask,
  submitTask,
  EmployeeDashboardData,
  Task,
} from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatsCard } from '@/components/ui/stats-card';
import { TaskCard } from '@/components/tasks/TaskCard';
import { FileUpload } from '@/components/tasks/FileUpload';
import { DashboardSkeleton } from './DashboardSkeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FileIcon } from '@/components/ui/file-icon';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  ClipboardList,
  CheckCircle,
  Clock,
  AlertCircle,
  Play,
  Send,
  Loader2,
  Inbox,
  Paperclip,
  Flag,
  Calendar,
  FileText,
  FolderOpen,
} from 'lucide-react';
import { PriorityBadge } from '@/components/tasks/PriorityBadge';

export function EmployeeDashboard() {
  const [dashboardData, setDashboardData] = useState<EmployeeDashboardData | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submissionFiles, setSubmissionFiles] = useState<File[]>([]);
  const [actionLoading, setActionLoading] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashData, tasksData] = await Promise.all([
        getEmployeeDashboard(),
        getEmployeeTasks(),
      ]);
      setDashboardData(dashData);
      setTasks(tasksData);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartTask = (taskId: number) => {
    setConfirmDialog({
      open: true,
      title: 'Start Task',
      description: 'Are you ready to start working on this task?',
      onConfirm: async () => {
        setActionLoading(true);
        try {
          await startTask(taskId);
          await loadData();
          setSelectedTask(null);
        } catch (err) {
          console.error('Failed to start task:', err);
        } finally {
          setActionLoading(false);
          setConfirmDialog((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  const handleSubmitTask = (taskId: number) => {
    setConfirmDialog({
      open: true,
      title: 'Submit Task',
      description: 'Submit this task for review? You will not be able to modify it after submission.',
      onConfirm: async () => {
        setActionLoading(true);
        try {
          await submitTask(taskId, {
            submission_notes: submissionNotes,
            files: submissionFiles,
          });
          setSubmissionNotes('');
          setSubmissionFiles([]);
          await loadData();
          setSelectedTask(null);
        } catch (err) {
          console.error('Failed to submit task:', err);
        } finally {
          setActionLoading(false);
          setConfirmDialog((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  // Filter tasks by status
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const submittedTasks = tasks.filter((t) => t.status === 'submitted');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const TaskColumn = ({
    title,
    icon: Icon,
    iconColor,
    tasks,
    status,
    badgeVariant,
  }: {
    title: string;
    icon: React.ElementType;
    iconColor: string;
    tasks: Task[];
    status: string;
    badgeVariant: 'pending' | 'in_progress' | 'submitted' | 'completed';
  }) => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className={`w-5 h-5 ${iconColor}`} aria-hidden="true" />
          {title}
          <Badge variant={badgeVariant} className="ml-auto">
            {tasks.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-8 gap-3">
            <Inbox className="w-10 h-10 text-muted-foreground/60" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">No {status} tasks</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                showCreator
                onClick={() => setSelectedTask(task)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto text-destructive/60 mb-4" aria-hidden="true" />
        <h3 className="text-lg font-medium text-card-foreground">Failed to load dashboard</h3>
        <p className="text-muted-foreground">Please try refreshing the page.</p>
      </div>
    );
  }

  const { stats } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-card-foreground">My Dashboard</h2>
        <p className="text-muted-foreground">View and manage your assigned tasks</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={stats.total_tasks}
          icon={ClipboardList}
          description="All assigned tasks"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          description="Waiting to start"
        />
        <StatsCard
          title="In Progress"
          value={stats.in_progress}
          icon={Play}
          description="Currently working"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle}
          description="Finished tasks"
        />
      </div>

      {/* Overdue Warning */}
      {stats.overdue && stats.overdue > 0 && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-destructive" aria-hidden="true" />
          <div>
            <p className="font-medium text-destructive">
              You have {stats.overdue} overdue task{stats.overdue > 1 ? 's' : ''}
            </p>
            <p className="text-sm text-destructive/80">
              Please complete them as soon as possible.
            </p>
          </div>
        </div>
      )}

      {/* Tasks by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskColumn
          title="Pending Tasks"
          icon={Clock}
          iconColor="text-amber-500"
          tasks={pendingTasks}
          status="pending"
          badgeVariant="pending"
        />
        <TaskColumn
          title="In Progress"
          icon={Play}
          iconColor="text-blue-500"
          tasks={inProgressTasks}
          status="in progress"
          badgeVariant="in_progress"
        />
        <TaskColumn
          title="Submitted"
          icon={Send}
          iconColor="text-purple-500"
          tasks={submittedTasks}
          status="submitted"
          badgeVariant="submitted"
        />
        <TaskColumn
          title="Completed"
          icon={CheckCircle}
          iconColor="text-green-500"
          tasks={completedTasks}
          status="completed"
          badgeVariant="completed"
        />
      </div>

      {/* Task Action Dialog */}
      <Dialog open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
          {selectedTask && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedTask.title}</DialogTitle>
                <DialogDescription>
                  Assigned by {selectedTask.created_by.first_name || selectedTask.created_by.username}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Description</h4>
                  <p className="text-sm text-card-foreground">
                    {selectedTask.description || 'No description provided.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Status</h4>
                    <Badge
                      variant={
                        selectedTask.status === 'completed'
                          ? 'completed'
                          : selectedTask.status === 'submitted'
                          ? 'submitted'
                          : selectedTask.status === 'in_progress'
                          ? 'in_progress'
                          : 'pending'
                      }
                    >
                      {selectedTask.status_display}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Priority</h4>
                    <PriorityBadge priority={selectedTask.priority} />
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    Due Date
                  </h4>
                  <p className="text-sm text-card-foreground">
                    {selectedTask.due_date
                      ? new Date(selectedTask.due_date).toLocaleDateString()
                      : 'Not set'}
                  </p>
                </div>

                {selectedTask.is_overdue && (
                  <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-destructive" aria-hidden="true" />
                    <p className="text-sm text-destructive font-medium">
                      This task is overdue
                    </p>
                  </div>
                )}

                {/* Task Files from Boss */}
                {selectedTask.task_files && selectedTask.task_files.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-card-foreground mb-2 flex items-center gap-2">
                      <Paperclip className="w-4 h-4" aria-hidden="true" />
                      Attachments from Boss ({selectedTask.task_files.length})
                    </h4>
                    <div className="space-y-2">
                      {selectedTask.task_files.map((file) => (
                        <a
                          key={file.id}
                          href={file.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-2 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors"
                        >
                          <FileIcon fileType={file.file_type} filename={file.filename} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-card-foreground truncate">
                              {file.filename}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {file.file_size_formatted}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons based on status */}
                {selectedTask.status === 'pending' && (
                  <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <p className="text-sm text-primary mb-3">
                      Ready to start working on this task?
                    </p>
                    <Button
                      onClick={() => handleStartTask(selectedTask.id)}
                      disabled={actionLoading}
                      className="w-full gap-2"
                    >
                      {actionLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      Start Task
                    </Button>
                  </div>
                )}

                {selectedTask.status === 'in_progress' && (
                  <div className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-900 space-y-4">
                    <p className="text-sm text-purple-700 dark:text-purple-300 font-medium flex items-center gap-2">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      Complete the task and submit for review:
                    </p>

                    {/* Submission Notes */}
                    <div className="space-y-2">
                      <Label htmlFor="submission_notes" className="text-sm text-card-foreground">
                        Submission Notes (Optional)
                      </Label>
                      <Textarea
                        id="submission_notes"
                        placeholder="Add notes about your work, progress, or any issues encountered..."
                        value={submissionNotes}
                        onChange={(e) => setSubmissionNotes(e.target.value)}
                        rows={3}
                      />
                    </div>

                    {/* File Upload */}
                    <div className="space-y-2">
                      <Label className="text-sm text-card-foreground flex items-center gap-2">
                        <Paperclip className="w-4 h-4" aria-hidden="true" />
                        Attach Files (Optional)
                      </Label>
                      <FileUpload
                        files={submissionFiles}
                        onFilesChange={setSubmissionFiles}
                        disabled={actionLoading}
                      />
                    </div>

                    {/* Selected Files Summary */}
                    {submissionFiles.length > 0 && (
                      <p className="text-sm text-purple-700 dark:text-purple-300">
                        {submissionFiles.length} file{submissionFiles.length > 1 ? 's' : ''} selected for upload
                      </p>
                    )}

                    <Button
                      onClick={() => handleSubmitTask(selectedTask.id)}
                      disabled={actionLoading}
                      className="w-full gap-2"
                    >
                      {actionLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      Submit Task
                    </Button>
                  </div>
                )}

                {selectedTask.status === 'submitted' && (
                  <div className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-900">
                    <p className="text-sm text-purple-700 dark:text-purple-300">
                      Task submitted and pending review by your boss.
                    </p>
                  </div>
                )}

                {selectedTask.status === 'completed' && (
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                    <p className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" aria-hidden="true" />
                      Task completed! Great job!
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedTask(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        onConfirm={confirmDialog.onConfirm}
      />
    </div>
  );
}
