'use client';

/**
 * Boss Dashboard Component
 *
 * Main dashboard for boss users to manage tasks, monitor employees,
 * and approve pending employee registrations.
 */
import { useEffect, useState } from 'react';
import {
  getBossDashboard,
  getBossTasks,
  getPendingEmployees,
  approveEmployee,
  rejectEmployee,
  completeTask,
  deleteTask,
  deleteUser,
  BossDashboardData,
  Task,
  User,
  EmployeeStats,
} from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatsCard } from '@/components/ui/stats-card';
import { TaskCard } from '@/components/tasks/TaskCard';
import { CreateTaskDialog } from './CreateTaskDialog';
import { CreateEmployeeDialog } from './CreateEmployeeDialog';
import { EditTaskDialog } from './EditTaskDialog';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  ClipboardList,
  CheckCircle,
  Clock,
  AlertCircle,
  Users,
  TrendingUp,
  Trash2,
  Check,
  Loader2,
  Edit,
  FileText,
  Calendar,
  User as UserIcon,
  Flag,
  UserCheck,
  UserX,
  ShieldAlert,
  MoreVertical,
  MessageCircle,
  Inbox,
  FolderOpen,
} from 'lucide-react';
import { PriorityBadge } from '@/components/tasks/PriorityBadge';

export function BossDashboard() {
  const [dashboardData, setDashboardData] = useState<BossDashboardData | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pendingEmployees, setPendingEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [approvalLoading, setApprovalLoading] = useState<number | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeStats | null>(null);
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    destructive?: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    destructive: false,
    onConfirm: () => {},
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashData, tasksData, pendingData] = await Promise.all([
        getBossDashboard(),
        getBossTasks(),
        getPendingEmployees(),
      ]);
      setDashboardData(dashData);
      setTasks(tasksData);
      setPendingEmployees(pendingData);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleComplete = async (taskId: number) => {
    setActionLoading(true);
    try {
      await completeTask(taskId);
      await loadData();
      setSelectedTask(null);
    } catch (err) {
      console.error('Failed to complete task:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = (taskId: number) => {
    setConfirmDialog({
      open: true,
      title: 'Delete Task',
      description: 'Are you sure you want to delete this task? This action cannot be undone.',
      destructive: true,
      onConfirm: async () => {
        setActionLoading(true);
        try {
          await deleteTask(taskId);
          await loadData();
          setSelectedTask(null);
        } catch (err) {
          console.error('Failed to delete task:', err);
        } finally {
          setActionLoading(false);
          setConfirmDialog((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  const handleApproveEmployee = async (employeeId: number) => {
    setApprovalLoading(employeeId);
    try {
      await approveEmployee(employeeId);
      await loadData();
    } catch (err) {
      console.error('Failed to approve employee:', err);
    } finally {
      setApprovalLoading(null);
    }
  };

  const handleRejectEmployee = (employeeId: number) => {
    setConfirmDialog({
      open: true,
      title: 'Reject Employee',
      description: 'Are you sure you want to reject this employee? Their account will be deleted.',
      destructive: true,
      onConfirm: async () => {
        setApprovalLoading(employeeId);
        try {
          await rejectEmployee(employeeId);
          await loadData();
        } catch (err) {
          console.error('Failed to reject employee:', err);
        } finally {
          setApprovalLoading(null);
          setConfirmDialog((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  const handleDeleteEmployee = (employeeId: number) => {
    setConfirmDialog({
      open: true,
      title: 'Delete Team Member',
      description: 'Are you sure you want to delete this employee? This action cannot be undone.',
      destructive: true,
      onConfirm: async () => {
        setDeleteLoading(true);
        try {
          await deleteUser(employeeId);
          await loadData();
          setEmployeeDialogOpen(false);
          setSelectedEmployee(null);
        } catch (err) {
          console.error('Failed to delete employee:', err);
        } finally {
          setDeleteLoading(false);
          setConfirmDialog((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  const handleMessageEmployee = (employeeId: number) => {
    // Trigger chat panel to open with this employee
    // We'll dispatch a custom event that the ChatPanel listens for
    window.dispatchEvent(new CustomEvent('openChat', { detail: { userId: employeeId } }));
    setEmployeeDialogOpen(false);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Not set';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Invalid date';
    }
  };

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

  const { stats, employees, recent_submissions } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-card-foreground">Boss Dashboard</h2>
          <p className="text-muted-foreground">Monitor tasks and manage your team</p>
        </div>
        <div className="flex gap-2">
          <CreateEmployeeDialog onEmployeeCreated={loadData} />
          <CreateTaskDialog onTaskCreated={loadData} />
        </div>
      </div>

      {/* Pending Approvals Alert */}
      {pendingEmployees.length > 0 && (
        <Card className="border-amber-300 bg-amber-50/50 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-amber-800 dark:text-amber-200">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              Pending Approvals ({pendingEmployees.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingEmployees.map((emp) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between p-3 bg-card rounded-lg border border-amber-200 dark:border-amber-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900 rounded-full flex items-center justify-center">
                      <UserIcon className="w-4 h-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-card-foreground">
                        {emp.first_name || emp.last_name
                          ? `${emp.first_name} ${emp.last_name}`.trim()
                          : emp.username}
                      </p>
                      <p className="text-xs text-muted-foreground">{emp.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
                      onClick={() => handleRejectEmployee(emp.id)}
                      disabled={approvalLoading === emp.id}
                    >
                      {approvalLoading === emp.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <UserX className="w-3 h-3" />
                      )}
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      className="gap-1"
                      onClick={() => handleApproveEmployee(emp.id)}
                      disabled={approvalLoading === emp.id}
                    >
                      {approvalLoading === emp.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <UserCheck className="w-3 h-3" />
                      )}
                      Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={stats.total_tasks}
          icon={ClipboardList}
          description="All assigned tasks"
        />
        <StatsCard
          title="In Progress"
          value={stats.in_progress}
          icon={Clock}
          description="Currently being worked on"
        />
        <StatsCard
          title="Submitted"
          value={stats.submitted}
          icon={TrendingUp}
          description="Pending your review"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle}
          description="Successfully finished"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks Section */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5" aria-hidden="true" />
                All Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tasks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <FolderOpen className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-medium text-card-foreground">No tasks yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first task to get started</p>
                  <CreateTaskDialog onTaskCreated={loadData} />
                </div>
              ) : (
                <div className="grid gap-4">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      showAssignee
                      onClick={() => setSelectedTask(task)}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Submissions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
                Recent Submissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recent_submissions.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-8 gap-3">
                  <Inbox className="w-10 h-10 text-muted-foreground/60" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">No submissions yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recent_submissions.map((task) => (
                    <div
                      key={task.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Recent submission: ${task.title}`}
                      className="p-3 bg-muted/40 rounded-lg cursor-pointer hover:bg-muted/60 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      onClick={() => setSelectedTask(task)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedTask(task);
                        }
                      }}
                    >
                      <p className="font-medium text-sm line-clamp-1 text-card-foreground">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        By: {task.assigned_to.first_name || task.assigned_to.username}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Employee Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="w-4 h-4" aria-hidden="true" />
                Team Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {employees.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-8 gap-3">
                  <Users className="w-10 h-10 text-muted-foreground/60" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">No employees registered</p>
                  <CreateEmployeeDialog onEmployeeCreated={loadData} />
                </div>
              ) : (
                <div className="space-y-1">
                  {employees.map((emp) => (
                    <div
                      key={emp.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Team member: ${emp.full_name}`}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/40 cursor-pointer group focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      onClick={() => {
                        setSelectedEmployee(emp);
                        setEmployeeDialogOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedEmployee(emp);
                          setEmployeeDialogOpen(true);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <UserIcon className="w-4 h-4 text-primary" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-card-foreground">{emp.full_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {emp.completed}/{emp.task_count} completed
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {emp.pending > 0 && (
                            <Badge variant="pending" className="text-xs">
                              {emp.pending}
                            </Badge>
                          )}
                          {emp.in_progress > 0 && (
                            <Badge variant="in_progress" className="text-xs">
                              {emp.in_progress}
                            </Badge>
                          )}
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity focus-visible:opacity-100"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`Actions for ${emp.full_name}`}
                            >
                              <MoreVertical className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEmployee(emp);
                                setEmployeeDialogOpen(true);
                              }}
                            >
                              <UserIcon className="w-4 h-4 mr-2" aria-hidden="true" />
                              View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMessageEmployee(emp.id);
                              }}
                            >
                              <MessageCircle className="w-4 h-4 mr-2" aria-hidden="true" />
                              Message
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive focus:bg-destructive/10"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteEmployee(emp.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                              Delete Member
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Task Detail Dialog */}
      <Dialog open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          {selectedTask && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedTask.title}</DialogTitle>
                <DialogDescription>
                  Task #{selectedTask.id} • Created on {formatDate(selectedTask.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Task Info */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <UserIcon className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    <span className="text-muted-foreground">Assigned to:</span>
                    <span className="font-medium text-card-foreground">
                      {selectedTask.assigned_to.first_name || selectedTask.assigned_to.username}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    <span className="text-muted-foreground">Due:</span>
                    <span className="font-medium text-card-foreground">{formatDate(selectedTask.due_date)}</span>
                  </div>
                </div>

                {/* Status & Priority */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Status:</span>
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
                  <div className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    <PriorityBadge priority={selectedTask.priority} />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h4 className="text-sm font-medium text-card-foreground mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    Description
                  </h4>
                  <p className="text-sm text-muted-foreground bg-muted/40 p-3 rounded-lg">
                    {selectedTask.description || 'No description provided.'}
                  </p>
                </div>

                {/* Task Files */}
                {selectedTask.task_files && selectedTask.task_files.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-card-foreground mb-2">
                      Attachments ({selectedTask.task_files.length})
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

                {/* Submission Notes */}
                {selectedTask.submission_notes && (
                  <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <h4 className="text-sm font-medium text-primary mb-1">
                      Submission Notes
                    </h4>
                    <p className="text-sm text-primary/80">
                      {selectedTask.submission_notes}
                    </p>
                  </div>
                )}

                {/* Submission Files */}
                {selectedTask.submission_files && selectedTask.submission_files.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-card-foreground mb-2">
                      Submission Files ({selectedTask.submission_files.length})
                    </h4>
                    <div className="space-y-2">
                      {selectedTask.submission_files.map((file) => (
                        <a
                          key={file.id}
                          href={file.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-2 bg-amber-50 dark:bg-amber-950/20 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-950/30 transition-colors"
                        >
                          <FileIcon fileType={file.file_type} filename={file.filename} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-card-foreground truncate">
                              {file.filename}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {file.file_size_formatted} • {file.uploader_name}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter className="gap-2 flex-wrap">
                {/* Edit Button - Show for all non-completed tasks */}
                {selectedTask.status !== 'completed' && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setTaskToEdit(selectedTask);
                      setSelectedTask(null);
                    }}
                    disabled={actionLoading}
                    className="gap-2"
                  >
                    <Edit className="w-4 h-4" aria-hidden="true" />
                    Edit Task
                  </Button>
                )}

                <Button
                  variant="outline"
                  onClick={() => handleDelete(selectedTask.id)}
                  disabled={actionLoading}
                  className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Delete
                </Button>

                {selectedTask.status === 'submitted' && (
                  <Button
                    onClick={() => handleComplete(selectedTask.id)}
                    disabled={actionLoading}
                    className="gap-2"
                  >
                    {actionLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    Mark Complete
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <EditTaskDialog
        task={taskToEdit}
        open={!!taskToEdit}
        onOpenChange={() => setTaskToEdit(null)}
        onTaskUpdated={loadData}
      />

      {/* Employee Profile Dialog */}
      <Dialog open={employeeDialogOpen} onOpenChange={setEmployeeDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          {selectedEmployee && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">Employee Profile</DialogTitle>
              </DialogHeader>

              <div className="flex flex-col items-center py-4">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <UserIcon className="w-10 h-10 text-primary" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">{selectedEmployee.full_name}</h3>
                <p className="text-sm text-muted-foreground">@{selectedEmployee.username}</p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between p-2 bg-muted/40 rounded">
                  <span className="text-muted-foreground">Total Tasks</span>
                  <span className="font-medium text-card-foreground">{selectedEmployee.task_count}</span>
                </div>
                <div className="flex justify-between p-2 bg-muted/40 rounded">
                  <span className="text-muted-foreground">Completed</span>
                  <span className="font-medium text-green-600">{selectedEmployee.completed}</span>
                </div>
                <div className="flex justify-between p-2 bg-muted/40 rounded">
                  <span className="text-muted-foreground">Pending</span>
                  <span className="font-medium text-amber-600">{selectedEmployee.pending}</span>
                </div>
                <div className="flex justify-between p-2 bg-muted/40 rounded">
                  <span className="text-muted-foreground">In Progress</span>
                  <span className="font-medium text-blue-600">{selectedEmployee.in_progress}</span>
                </div>
              </div>

              <DialogFooter className="gap-2 flex-col sm:flex-row">
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => handleMessageEmployee(selectedEmployee.id)}
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Message
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDeleteEmployee(selectedEmployee.id)}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Delete Member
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
        destructive={confirmDialog.destructive}
        confirmLabel={confirmDialog.destructive ? 'Delete' : 'Confirm'}
        onConfirm={confirmDialog.onConfirm}
      />
    </div>
  );
}
