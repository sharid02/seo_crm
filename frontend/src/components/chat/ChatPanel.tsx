'use client';

/**
 * Chat Panel Component
 *
 * Real-time messaging panel for dashboard.
 * Supports text messages and file attachments.
 * Polls for new messages every 5 seconds.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  getConversations,
  getMessages,
  sendMessage,
  markMessagesAsRead,
  getUnreadMessageCount,
  getAllUsers,
  Conversation,
  Message,
  User,
} from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Badge } from '@/components/ui/badge';
import {
  MessageCircle,
  Send,
  Paperclip,
  X,
  ChevronLeft,
  Loader2,
  User as UserIcon,
  Plus,
  Check,
  CheckCheck,
} from 'lucide-react';

interface ChatPanelProps {
  currentUser: User;
}

export function ChatPanel({ currentUser }: ChatPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [sendError, setSendError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load conversations
  const loadConversations = useCallback(async () => {
    try {
      const data = await getConversations();
      setConversations(data);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, []);

  // Load all users for "New Message"
  const loadAllUsers = useCallback(async () => {
    try {
      const data = await getAllUsers();
      // Filter out current user
      setAllUsers(data.filter((u) => u.id !== currentUser.id));
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  }, [currentUser.id]);

  // Load messages with selected user
  const loadMessages = useCallback(async (userId: number) => {
    setLoading(true);
    try {
      const data = await getMessages(userId);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get unread count
  const loadUnreadCount = useCallback(async () => {
    try {
      const data = await getUnreadMessageCount();
      setUnreadCount(data.unread_count);
    } catch (err) {
      console.error('Failed to load unread count:', err);
    }
  }, []);

  // Listen for openChat events from dashboard
  useEffect(() => {
    const handleOpenChat = (event: CustomEvent<{ userId: number }>) => {
      const userId = event.detail.userId;
      const user = allUsers.find((u) => u.id === userId);
      if (user) {
        setIsOpen(true);
        setShowNewMessage(false);
        handleSelectUser(user);
      }
    };

    window.addEventListener('openChat', handleOpenChat as EventListener);
    return () => {
      window.removeEventListener('openChat', handleOpenChat as EventListener);
    };
  }, [allUsers]);

  // Initial load
  useEffect(() => {
    loadConversations();
    loadUnreadCount();
    loadAllUsers();
  }, [loadConversations, loadUnreadCount, loadAllUsers]);

  // Poll for new messages
  useEffect(() => {
    if (isOpen) {
      pollIntervalRef.current = setInterval(() => {
        if (selectedUser) {
          loadMessages(selectedUser.id);
        }
        loadConversations();
        loadUnreadCount();
      }, 5000);
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [isOpen, selectedUser, loadMessages, loadConversations, loadUnreadCount]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Mark messages as read when selecting a user
  const handleSelectUser = async (user: User) => {
    setSelectedUser(user);
    await loadMessages(user.id);
    await markMessagesAsRead(user.id);
    await loadConversations();
    await loadUnreadCount();
  };

  // Send message
  const handleSend = async () => {
    if (!selectedUser) {
      console.log('No selected user');
      return;
    }
    if (!messageText.trim() && !selectedFile) {
      console.log('No content or file');
      return;
    }

    setSending(true);
    setSendError('');
    try {
      await sendMessage({
        receiver_id: selectedUser.id,
        content: messageText.trim() || undefined,
        file: selectedFile || undefined,
      });
      setMessageText('');
      setSelectedFile(null);
      await loadMessages(selectedUser.id);
      await loadConversations();
    } catch (err: any) {
      console.error('Failed to send message:', err);
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.content?.[0] ||
        err.response?.data?.receiver_id?.[0] ||
        err.response?.data?.non_field_errors?.[0] ||
        'Failed to send message. Please try again.';
      setSendError(errorMsg);
    } finally {
      setSending(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // Format time
  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  // Format date
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
      }
    } catch {
      return '';
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const date = new Date(msg.created_at).toDateString();
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {} as Record<string, Message[]>);

  const UserAvatar = ({ user }: { user: User }) => (
    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
      {user.avatar_url ? (
        <img
          src={user.avatar_url}
          alt={user.username}
          className="w-full h-full rounded-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <UserIcon className="w-4 h-4 text-primary" aria-hidden="true" />
      )}
    </div>
  );

  if (!isOpen) {
    return (
      <Button
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-50 motion-safe:transition-transform motion-safe:hover:scale-105"
        onClick={() => setIsOpen(true)}
        aria-label={`Open messages. ${unreadCount > 0 ? `${unreadCount} unread` : 'No unread messages'}`}
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-[400px] h-[600px] shadow-xl z-50 flex flex-col">
      {/* Header */}
      <CardHeader className="pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2 text-card-foreground">
            {selectedUser ? (
              <>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="h-8 w-8"
                  onClick={() => {
                    setSelectedUser(null);
                    setMessages([]);
                  }}
                  aria-label="Back to conversations"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="flex items-center gap-2">
                  <UserAvatar user={selectedUser} />
                  <span>{selectedUser.first_name || selectedUser.username}</span>
                </div>
              </>
            ) : (
              <>
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                Messages
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </>
            )}
          </CardTitle>
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8"
            onClick={() => setIsOpen(false)}
            aria-label="Close messages"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        {selectedUser ? (
          <>
            {/* Messages Area */}
            <div className="flex-1 px-4 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
                  <MessageCircle className="w-10 h-10 text-muted-foreground/60" aria-hidden="true" />
                  <p className="text-sm text-center">No messages yet.<br />Start a conversation!</p>
                </div>
              ) : (
                <div className="space-y-4 py-4">
                  {Object.entries(groupedMessages).reverse().map(([date, msgs]) => (
                    <div key={date}>
                      <div className="flex justify-center mb-3">
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {formatDate(msgs[0].created_at)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {msgs.map((msg) => {
                          const isOwn = msg.sender.id === currentUser.id;
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${
                                  isOwn
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted text-card-foreground'
                                }`}
                              >
                                {msg.content && <p>{msg.content}</p>}
                                {msg.file_url && (
                                  <div className="mt-1">
                                    {msg.message_type === 'image' ? (
                                      <a
                                        href={msg.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block"
                                      >
                                        <img
                                          src={msg.file_url}
                                          alt={msg.file_name || 'Attached image'}
                                          className="max-w-[200px] rounded"
                                          onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                          }}
                                        />
                                      </a>
                                    ) : (
                                      <a
                                        href={msg.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 bg-white/20 rounded"
                                      >
                                        <Paperclip className="w-4 h-4 shrink-0" />
                                        <span className="truncate max-w-[150px]">
                                          {msg.file_name}
                                        </span>
                                      </a>
                                    )}
                                  </div>
                                )}
                                <p
                                  className={`text-xs mt-1 flex items-center gap-1 ${
                                    isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
                                  }`}
                                >
                                  {formatTime(msg.created_at)}
                                  {isOwn && (
                                    <span className="inline-flex" aria-label={msg.is_read ? 'Read' : 'Sent'}>
                                      {msg.is_read ? (
                                        <CheckCheck className="w-3 h-3" />
                                      ) : (
                                        <Check className="w-3 h-3" />
                                      )}
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t p-3 shrink-0">
              {sendError && (
                <div className="flex items-center gap-2 mb-2 p-2 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
                  <span className="flex-1">{sendError}</span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-6 w-6 text-destructive"
                    onClick={() => setSendError('')}
                    aria-label="Dismiss error"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              )}
              {selectedFile && (
                <div className="flex items-center gap-2 mb-2 p-2 bg-muted rounded text-sm">
                  <Paperclip className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate flex-1 text-card-foreground">{selectedFile.name}</span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-6 w-6"
                    onClick={() => setSelectedFile(null)}
                    aria-label="Remove selected file"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileSelect}
                  accept="image/*,.pdf,.doc,.docx,.txt"
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Attach file"
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                <Input
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1"
                  aria-label="Message text"
                />
                <Button
                  size="icon"
                  className="shrink-0"
                  onClick={handleSend}
                  disabled={sending || (!messageText.trim() && !selectedFile)}
                  aria-label="Send message"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : showNewMessage ? (
          /* New Message - User List */
          <div className="flex-1 px-4 overflow-y-auto">
            <div className="flex items-center gap-2 mb-3 pt-3">
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-8 w-8"
                onClick={() => setShowNewMessage(false)}
                aria-label="Back to conversations"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h3 className="font-medium text-sm text-card-foreground">New Message</h3>
            </div>
            {allUsers.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p className="text-sm">No users available.</p>
              </div>
            ) : (
              <div className="space-y-1 py-2">
                {allUsers.map((user) => (
                  <button
                    key={user.id}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent hover:text-accent-foreground text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    onClick={() => {
                      setShowNewMessage(false);
                      handleSelectUser(user);
                    }}
                  >
                    <UserAvatar user={user} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate text-card-foreground">
                        {user.first_name
                          ? `${user.first_name} ${user.last_name}`.trim()
                          : user.username}
                      </p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Conversations List */
          <div className="flex-1 px-4 overflow-y-auto">
            <div className="flex items-center justify-between pt-3 pb-2">
              <h3 className="font-medium text-sm text-card-foreground">Conversations</h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1 text-primary"
                onClick={() => setShowNewMessage(true)}
              >
                <Plus className="w-4 h-4" />
                New
              </Button>
            </div>
            {conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
                <MessageCircle className="w-10 h-10 text-muted-foreground/60" aria-hidden="true" />
                <p className="text-sm text-center">No conversations yet.</p>
                <Button
                  size="sm"
                  className="gap-1"
                  onClick={() => setShowNewMessage(true)}
                >
                  <Plus className="w-4 h-4" />
                  Start a conversation
                </Button>
              </div>
            ) : (
              <div className="space-y-1 py-2">
                {conversations.map((conv) => (
                  <button
                    key={conv.user.id}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent hover:text-accent-foreground text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    onClick={() => handleSelectUser(conv.user)}
                  >
                    <UserAvatar user={conv.user} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm truncate text-card-foreground">
                          {conv.user.first_name
                            ? `${conv.user.first_name} ${conv.user.last_name}`.trim()
                            : conv.user.username}
                        </p>
                        {conv.unread_count > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {conv.unread_count}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {conv.last_message}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
