import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Chat, Character } from '../types';
import { MessageSquare, Plus, Trash2, User } from 'lucide-react';

interface ChatListProps {
  userId: string;
  onSelectChat: (chat: Chat, character: Character) => void;
  onNewChat: () => void;
  activeChatId?: string;
}

export function ChatList({ userId, onSelectChat, onNewChat, activeChatId }: ChatListProps) {
  const [chats, setChats] = useState<(Chat & { character?: Character })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChats();
  }, [userId]);

  const fetchChats = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('chats')
      .select('*, character:characters(*)')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    if (data) setChats(data);
    setLoading(false);
  };

  const deleteChat = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await supabase.from('chats').delete().eq('id', id);
    fetchChats();
  };

  const formatRelativeTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-gold-500/12">
        <button
          onClick={onNewChat}
          className="w-full btn-primary flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Conversation
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
          </div>
        ) : chats.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <MessageSquare className="w-8 h-8 text-cream-500/40 mx-auto mb-3" />
            <p className="text-sm text-cream-400">No conversations yet</p>
            <p className="text-xs text-cream-500/60 mt-1">Start a new chat to begin</p>
          </div>
        ) : (
          <div className="space-y-0.5 px-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => chat.character && onSelectChat(chat, chat.character)}
                className={`group flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all ${
                  activeChatId === chat.id
                    ? 'bg-navy-800/60 border border-gold-500/20'
                    : 'hover:bg-navy-800/30 border border-transparent'
                }`}
              >
                {chat.character?.avatar_url ? (
                  <img src={chat.character.avatar_url} alt={chat.character.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-navy-800 border border-gold-500/15 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-gold-400" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-cream-200 truncate">
                    {chat.character?.name || chat.title}
                  </p>
                  <p className="text-xs text-cream-500 truncate">{formatRelativeTime(chat.updated_at)}</p>
                </div>
                <button
                  onClick={(e) => deleteChat(e, chat.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded hover:bg-navy-700 text-cream-500 hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
