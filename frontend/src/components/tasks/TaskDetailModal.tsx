'use client';

/**
 * Task Detail Modal Component
 * 
 * Displays full task details with file management.
 * Supports file uploads for submission (employee) and viewing all files.
 */
import { useState } from 'react';
import { Task, TaskFile, submitTask, startTask, completeTask, deleteTaskFile, uploadTaskFiles } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { TaskStatusBadge } from './TaskStatusBadge';
import { FileUpload, FileList } from './FileUpload';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Calendar, 
  Clock, 
  User, 
  CheckCircle, 
  Play, 
  Send,
  Loader2,
  Trash2,
  Upload
} from 'lucide-react';

interface TaskDetailModalProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskUpdated?: () => void;
}

export function TaskDetailModal({ 
  task, 
  open, 
  onOpenChange,
  onTaskUpdated 
}: TaskDetailModalProps) {
  const { user } = useAuth();
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submissionFiles, setSubmissionFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [error, setError] = useState('');

  if (!task) return null;

  const isBoss = user?.is_boss;
  const isAssignee = user?.id === task.assigned_to?.id;
  const isCreator = user?.id === task.created_by?.id;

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

  const handleStartTask = async () => {
    setIsStarting(true);
    setError('');
    try {
      await startTask(task.id);
      onTaskUpdated?.();
      onOpenChange(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to start task');
    } finally {
      setIsStarting(false);
    }
  };

  const handleSubmitTask = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      await submitTask(task.id, {
        submission_notes: submissionNotes,
        files: submissionFiles,
      });
      setSubmissionNotes('');
      setSubmissionFiles([]);
      onTaskUpdated?.();
      onOpenChange(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteTask = async () => {
    setIsCompleting(true);
    setError('');
    try {
      await completeTask(task.id);
      onTaskUpdated?.();
      onOpenChange(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to complete task');
    } finally {
      setIsCompleting(false);
    }
  };

  const handleDeleteFile = async (fileId: number) => {
    try {
      await deleteTaskFile(fileId);
      onTaskUpdated?.();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete file');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{task.title}</DialogTitle>
              <DialogDescription>
                Task #{task.id} • Created by {task.created_by?.first_name || task.created_by?.username}
              </DialogDescription>
            </div>
            <TaskStatusBadge status={task.status} />
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Task Info */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" aria-hidden="true" />
                <span>Assigned to: {task.assigned_to?.first_name || task.assigned_to?.username}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Due: {formatDate(task.due_date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>Created: {formatDate(task.created_at)}</span>
              </div>
            </div>

            {task.description && (
              <div className="p-4 bg-muted/40 rounded-lg">
                <Label className="text-sm font-medium text-foreground">Description</Label>
                <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{task.description}</p>
              </div>
            )}
          </div>

          {/* Task Files (from boss) */}
          {task.task_files && task.task_files.length > 0 && (
            <FileList 
              files={task.task_files} 
              onDelete={isCreator ? handleDeleteFile : undefined}
              canDelete={isCreator}
            />
          )}

          {/* Submission Section (for employee) */}
          {isAssignee && task.status === 'in_progress' && (
            <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900">Submit Task</h4>
              
              <div className="space-y-2">
                <Label htmlFor="submission_notes">Submission Notes</Label>
                <Textarea
                  id="submission_notes"
                  placeholder="Describe your work, provide updates, or add any notes..."
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Attach Files (Optional)</Label>
                <FileUpload
                  files={submissionFiles}
                  onFilesChange={setSubmissionFiles}
                  disabled={isSubmitting}
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <Button
                onClick={handleSubmitTask}
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</>
                ) : (
                  <><Send className="w-4 h-4 mr-2" /> Submit Task</>
                )}
              </Button>
            </div>
          )}

          {/* Submission Notes (if submitted) */}
          {task.submission_notes && (
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <Label className="text-sm font-medium text-yellow-900">Submission Notes</Label>
              <p className="text-sm text-yellow-800 mt-1 whitespace-pre-wrap">{task.submission_notes}</p>
              {task.submitted_at && (
                <p className="text-xs text-yellow-700 mt-2">
                  Submitted on {formatDate(task.submitted_at)}
                </p>
              )}
            </div>
          )}

          {/* Submission Files */}
          {task.submission_files && task.submission_files.length > 0 && (
            <FileList 
              files={task.submission_files}
              onDelete={isAssignee ? handleDeleteFile : undefined}
              canDelete={isAssignee && task.status !== 'completed'}
            />
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-4 border-t">
            {/* Employee Actions */}
            {isAssignee && task.status === 'pending' && (
              <Button onClick={handleStartTask} disabled={isStarting}>
                {isStarting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Starting...</>
                ) : (
                  <><Play className="w-4 h-4 mr-2" /> Start Task</>
                )}
              </Button>
            )}

            {/* Boss Actions */}
            {isCreator && task.status === 'submitted' && (
              <Button onClick={handleCompleteTask} disabled={isCompleting} variant="default">
                {isCompleting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Completing...</>
                ) : (
                  <><CheckCircle className="w-4 h-4 mr-2" /> Mark as Complete</>
                )}
              </Button>
            )}

            {/* Additional file upload for boss */}
            {isCreator && task.status !== 'completed' && (
              <Button 
                variant="outline" 
                onClick={() => {/* TODO: Add file upload dialog */}}
              >
                <Upload className="w-4 h-4 mr-2" /> Add Files
              </Button>
            )}
          </div>

          {error && !isAssignee && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
