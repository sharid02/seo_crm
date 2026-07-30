'use client';

/**
 * FileIcon Component
 *
 * Renders appropriate Lucide icons for file types instead of emojis.
 * Supports both backend file_type strings and frontend File objects.
 */
import { FileText, Image as ImageIcon, Archive, File as FileIconBase, Music, Video, Code } from 'lucide-react';

export type FileType = 'image' | 'document' | 'archive' | 'audio' | 'video' | 'code' | 'other';

interface FileIconProps {
  fileType?: FileType | string;
  filename?: string;
  className?: string;
}

function inferTypeFromFilename(filename: string): FileType {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];
  const docExts = ['pdf', 'doc', 'docx', 'txt', 'rtf', 'xls', 'xlsx', 'ppt', 'pptx', 'csv'];
  const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz', 'bz2'];
  const audioExts = ['mp3', 'wav', 'ogg', 'flac', 'm4a'];
  const videoExts = ['mp4', 'mov', 'avi', 'mkv', 'webm'];
  const codeExts = ['js', 'ts', 'tsx', 'jsx', 'py', 'java', 'html', 'css', 'json', 'xml', 'md'];

  if (imageExts.includes(ext)) return 'image';
  if (docExts.includes(ext)) return 'document';
  if (archiveExts.includes(ext)) return 'archive';
  if (audioExts.includes(ext)) return 'audio';
  if (videoExts.includes(ext)) return 'video';
  if (codeExts.includes(ext)) return 'code';
  return 'other';
}

export function getFileType(fileType?: string, filename?: string): FileType {
  if (fileType) {
    const normalized = fileType.toLowerCase();
    if (['image', 'document', 'archive', 'audio', 'video', 'code', 'other'].includes(normalized)) {
      return normalized as FileType;
    }
  }
  if (filename) {
    return inferTypeFromFilename(filename);
  }
  return 'other';
}

export function FileIcon({ fileType, filename, className = 'w-5 h-5' }: FileIconProps) {
  const type = getFileType(fileType, filename);

  switch (type) {
    case 'image':
      return <ImageIcon className={`${className} text-blue-500`} aria-hidden="true" />;
    case 'document':
      return <FileText className={`${className} text-green-600`} aria-hidden="true" />;
    case 'archive':
      return <Archive className={`${className} text-amber-600`} aria-hidden="true" />;
    case 'audio':
      return <Music className={`${className} text-purple-500`} aria-hidden="true" />;
    case 'video':
      return <Video className={`${className} text-rose-500`} aria-hidden="true" />;
    case 'code':
      return <Code className={`${className} text-slate-500`} aria-hidden="true" />;
    default:
      return <FileIconBase className={`${className} text-muted-foreground`} aria-hidden="true" />;
  }
}
