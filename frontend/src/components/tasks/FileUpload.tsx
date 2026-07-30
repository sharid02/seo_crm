'use client';

/**
 * File Upload Component
 * 
 * Reusable component for uploading files to tasks.
 * Supports drag & drop, multiple files, and validation.
 */
import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { X, Upload } from 'lucide-react';
import { FileIcon } from '@/components/ui/file-icon';
import { formatFileSize, MAX_FILE_SIZE, MAX_FILES_PER_UPLOAD } from '@/lib/api';


interface FileUploadProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  maxFiles?: number;
  disabled?: boolean;
}

export function FileUpload({ files, onFilesChange, maxFiles = MAX_FILES_PER_UPLOAD, disabled }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFiles = (fileList: FileList | null): File[] => {
    if (!fileList) return [];
    
    const validFiles: File[] = [];
    const newErrors: string[] = [];
    
    // Check total file count
    if (files.length + fileList.length > maxFiles) {
      newErrors.push(`Maximum ${maxFiles} files allowed. You can upload ${maxFiles - files.length} more.`);
      return [];
    }
    
    Array.from(fileList).forEach((file) => {
      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        newErrors.push(`${file.name} exceeds 10MB limit.`);
        return;
      }
      
      validFiles.push(file);
    });
    
    setErrors(newErrors);
    setTimeout(() => setErrors([]), 5000); // Clear errors after 5 seconds
    
    return validFiles;
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled) return;
    
    const newFiles = validateFiles(e.dataTransfer.files);
    if (newFiles.length > 0) {
      onFilesChange([...files, ...newFiles]);
    }
  }, [files, onFilesChange, disabled]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = validateFiles(e.target.files);
    if (newFiles.length > 0) {
      onFilesChange([...files, ...newFiles]);
    }
    // Reset input so same file can be selected again
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  const getFileIcon = (file: File) => {
    return <FileIcon filename={file.name} className="w-5 h-5" />;
  };

  return (
    <div className="space-y-3">
      {/* Drag & Drop Zone */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer
          transition-colors duration-200
          ${dragActive ? 'border-primary bg-primary/5' : 'border-input hover:border-muted-foreground'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload files"
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleChange}
          disabled={disabled}
        />
        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-primary">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Images, documents, archives up to 10MB each
        </p>
        <p className="text-xs text-muted-foreground/70">
          {files.length} of {maxFiles} files selected
        </p>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="space-y-1">
          {errors.map((error, index) => (
            <p key={index} className="text-sm text-destructive">{error}</p>
          ))}
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-muted/40 rounded-lg border"
            >
              <div className="flex items-center gap-3 min-w-0">
                {getFileIcon(file)}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-card-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeFile(index)}
                disabled={disabled}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                aria-label={`Remove ${file.name}`}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Component to display uploaded files with download/delete options
 */
interface FileListProps {
  files: Array<{
    id: number;
    file_url: string;
    filename: string;
    file_type: string;
    file_size_formatted: string;
    uploader_name: string;
    uploaded_at: string;
  }>;
  onDelete?: (fileId: number) => void;
  canDelete?: boolean;
}

export function FileList({ files, onDelete, canDelete }: FileListProps) {
  if (files.length === 0) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-card-foreground">
        Attached Files ({files.length})
      </h4>
      <div className="space-y-2">
        {files.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between p-3 bg-muted/40 rounded-lg border hover:bg-muted/60 transition-colors"
          >
            <a
              href={file.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 min-w-0 flex-1"
            >
              <FileIcon fileType={file.file_type} filename={file.filename} className="w-5 h-5" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-card-foreground truncate">
                  {file.filename}
                </p>
                <p className="text-xs text-muted-foreground">
                  {file.file_size_formatted} • {file.uploader_name}
                </p>
              </div>
            </a>
            {canDelete && onDelete && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onDelete(file.id)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                aria-label={`Delete ${file.filename}`}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
