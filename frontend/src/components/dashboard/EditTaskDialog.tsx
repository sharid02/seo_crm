'use client';

/**
 * Edit Task Dialog Component
 * 
 * Modal dialog for bosses to edit existing tasks.
 * Allows editing title, description, due date, and adding more files.
 */
import { useState, useEffect } from 'react';
import { Task, updateTask, getEmployees, User, uploadTaskFiles, deleteTaskFile } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, Save, X, Trash2 } from 'lucide-react';
import { FileUpload, FileList } from '@/components/tasks/FileUpload';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FileIcon } from '@/components/ui/file-icon';

interface EditTaskDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskUpdated?: () => void;
}

export function EditTaskDialog({ task, open, onOpenChange, onTaskUpdated }: EditTaskDialogProps) {
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    fileId: number | null;
  }>({
    open: false,
    fileId: null,
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assigned_to: 0,
    due_date: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
  });

  // Load task data when dialog opens
  useEffect(() => {
    if (open && task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        assigned_to: task.assigned_to?.id || 0,
        due_date: task.due_date ? new Date(task.due_date).toISOString().slice(0, 16) : '',
        priority: task.priority || 'medium',
      });
      loadEmployees();
    }
  }, [open, task]);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      console.error('Failed to load employees:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;
    
    setError('');
    
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }
    if (!formData.assigned_to) {
      setError('Please select an employee');
      return;
    }
    
    setSubmitting(true);
    try {
      // Update task details
      await updateTask(task.id, {
        title: formData.title,
        description: formData.description,
        assigned_to: formData.assigned_to,
        due_date: formData.due_date || undefined,
      });
      
      // Upload new files if any
      if (newFiles.length > 0) {
        await uploadTaskFiles(task.id, newFiles);
      }
      
      setNewFiles([]);
      onOpenChange(false);
      onTaskUpdated?.();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFile = (fileId: number) => {
    setConfirmDialog({ open: true, fileId });
  };

  const confirmDeleteFile = async () => {
    if (!confirmDialog.fileId) return;
    try {
      await deleteTaskFile(confirmDialog.fileId);
      onTaskUpdated?.();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete file');
    } finally {
      setConfirmDialog({ open: false, fileId: null });
    }
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>
            Update task details, change assignee, or add more files.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Task Title *</Label>
            <Input
              id="edit-title"
              placeholder="Enter task title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              placeholder="Describe the task in detail..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-assignee">Assign To *</Label>
            <Select
              value={formData.assigned_to.toString()}
              onValueChange={(value) =>
                setFormData({ ...formData, assigned_to: parseInt(value) })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an employee" />
              </SelectTrigger>
              <SelectContent>
                {loading ? (
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                ) : employees.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground text-center">
                    No employees found
                  </div>
                ) : (
                  employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id.toString()}>
                      {emp.first_name
                        ? `${emp.first_name} ${emp.last_name}`.trim()
                        : emp.username}{' '}
                      ({emp.email})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-priority">Priority</Label>
            <Select
              value={formData.priority}
              onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') =>
                setFormData({ ...formData, priority: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40" />
                    Low
                  </span>
                </SelectItem>
                <SelectItem value="medium">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400" />
                    Medium
                  </span>
                </SelectItem>
                <SelectItem value="high">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-400" />
                    High
                  </span>
                </SelectItem>
                <SelectItem value="urgent">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Urgent
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-due_date">Due Date</Label>
            <Input
              id="edit-due_date"
              type="datetime-local"
              value={formData.due_date}
              onChange={(e) =>
                setFormData({ ...formData, due_date: e.target.value })
              }
            />
          </div>

          {/* Existing Files */}
          {task.task_files && task.task_files.length > 0 && (
            <div className="space-y-2">
              <Label>Current Attachments</Label>
              <div className="space-y-2">
                {task.task_files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 bg-muted/40 rounded-lg border"
                  >
                    <a
                      href={file.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 min-w-0 flex-1"
                    >
                      <FileIcon fileType={file.file_type} filename={file.filename} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-card-foreground truncate">
                          {file.filename}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {file.file_size_formatted}
                        </p>
                      </div>
                    </a>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteFile(file.id)}
                      disabled={submitting}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      aria-label={`Delete ${file.filename}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add New Files */}
          <div className="space-y-2">
            <Label>Add More Attachments</Label>
            <FileUpload
              files={newFiles}
              onFilesChange={setNewFiles}
              disabled={submitting}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
              ) : (
                <><Save className="w-4 h-4 mr-2" /> Save Changes</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>

      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog({ open, fileId: null })}
        title="Delete Attachment"
        description="Are you sure you want to delete this file? This action cannot be undone."
        destructive
        confirmLabel="Delete"
        onConfirm={confirmDeleteFile}
      />
    </Dialog>
  );
}
