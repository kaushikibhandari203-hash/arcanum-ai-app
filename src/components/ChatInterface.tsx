import { useState, useRef, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Chat, Message, Character, MemoryEntry } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { WritingIndicator } from './WritingIndicator';
import { MemoryBank } from './MemoryBank';
import { Send, Brain, ChevronLeft, MoreHorizontal, User } from 'lucide-react';

interface ChatInterfaceProps {
  chat: Chat;
  character: Character;
  userId: string;
  onBack: () => void;
}

export function ChatInterface({ chat, character, userId, onBack }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [memoryBankOpen, setMemoryBankOpen] = useState(false);
  const [memoryVersion, setMemoryVersion] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const focusInput = useCallback(() => {
    if (!isGenerating && !memoryBankOpen) {
      inputRef.current?.focus();
    }
  }, [isGenerating, memoryBankOpen]);

  useEffect(() => {
    fetchMessages();
  }, [chat.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  // Auto-focus input on mount
  useEffect(() => {
    const timer = setTimeout(focusInput, 100);
    return () => clearTimeout(timer);
  }, [focusInput]);

  // Global keydown: if user types a printable character and input isn't focused, focus it
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInputFocused = document.activeElement === inputRef.current;

      // Don't intercept if user is in another input/textarea/contenteditable
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable) {
        return;
      }

      // Don't intercept modifier-only keys or special keys
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (['Escape', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].includes(e.key)) return;

      // If input isn't focused and user types a printable character, focus the input
      if (!isInputFocused && e.key.length === 1) {
        e.preventDefault();
        inputRef.current?.focus();
        setInput((prev) => prev + e.key);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Re-focus input after generation completes
  useEffect(() => {
    if (!isGenerating) {
      focusInput();
    }
  }, [isGenerating, focusInput]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chat.id)
      .order('created_at', { ascending: true });
    if (data) setMessages(data);
  };

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isGenerating) return;

    setInput('');
    setIsGenerating(true);

    // Save user message
    const { data: userMsg } = await supabase
      .from('messages')
      .insert({
        chat_id: chat.id,
        role: 'user',
        content: trimmed,
        model_used: '',
      })
      .select()
      .maybeSingle();

    if (userMsg) {
      setMessages((prev) => [...prev, userMsg]);
    }

    try {
      // Fetch memory entries for context
      const { data: memories } = await supabase
        .from('memory_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      const memoryContext = (memories || []).map((m: MemoryEntry) =>
        m.category === 'pinned_lore' ? `[LORE] ${m.content}` : `[FACT] ${m.content}`
      ).join('\n');

      // Build conversation history for the AI
      const conversationHistory = messages.slice(-20).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Call the edge function for dual-model AI response
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          character_id: character.id,
          character_name: character.name,
          system_prompt: character.system_prompt,
          speaking_style: character.speaking_style,
          personality_traits: character.personality_traits,
          memory_context: memoryContext,
          messages: [...conversationHistory, { role: 'user', content: trimmed }],
        }),
      });

      const result = await response.json();

      if (result.error) {
        throw new Error(result.error);
      }

      // Save assistant message
      const { data: assistantMsg } = await supabase
        .from('messages')
        .insert({
          chat_id: chat.id,
          role: 'assistant',
          content: result.content,
          model_used: result.model_used || 'dual-model',
        })
        .select()
        .maybeSingle();

      if (assistantMsg) {
        setMessages((prev) => [...prev, assistantMsg]);
      }

      // Llama Architect Layer: Auto-extract facts and update Memory Bank
      if (result.extracted_facts && result.extracted_facts.length > 0) {
        for (const fact of result.extracted_facts) {
          await supabase.from('memory_entries').insert({
            user_id: userId,
            chat_id: chat.id,
            content: fact,
            category: 'recent_fact',
            source: 'auto',
          });
        }
        // Bump memory version so Memory Bank drawer refreshes when opened
        setMemoryVersion((v) => v + 1);
      }
    } catch (err) {
      console.error('Failed to get AI response:', err);
      const { data: errorMsg } = await supabase
        .from('messages')
        .insert({
          chat_id: chat.id,
          role: 'assistant',
          content: '*pauses, a distant look crossing their features* I apologize... something seems to be interfering with my thoughts. Could you try again?',
          model_used: 'fallback',
        })
        .select()
        .maybeSingle();

      if (errorMsg) {
        setMessages((prev) => [...prev, errorMsg]);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
    // Shift+Enter naturally creates a newline in textarea, no handling needed
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gold-500/12 bg-navy-950/80 backdrop-blur-md">
        <button onClick={onBack} className="btn-ghost p-2 rounded-lg lg:hidden">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {character.avatar_url ? (
            <img src={character.avatar_url} alt={character.name} className="w-10 h-10 rounded-full object-cover gold-border" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-navy-800 border border-gold-500/20 flex items-center justify-center">
              <User className="w-5 h-5 text-gold-400" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-semibold text-cream-100 truncate">{character.name}</h2>
            <p className="text-xs text-cream-400 truncate">{character.speaking_style || 'Conversational'}</p>
          </div>
        </div>
        <button
          onClick={() => setMemoryBankOpen(true)}
          className="btn-ghost p-2 rounded-lg relative"
          title="Memory Bank"
        >
          <Brain className="w-5 h-5 text-gold-400" />
          {memoryVersion > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-gold-400 rounded-full animate-pulse-soft" />
          )}
        </button>
        <button className="btn-ghost p-2 rounded-lg">
          <MoreHorizontal className="w-5 h-5 text-cream-400" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-navy-800 border border-gold-500/20 flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-gold-400" />
            </div>
            <h3 className="font-serif text-xl text-cream-200 mb-2">Begin your story with {character.name}</h3>
            <p className="text-sm text-cream-400 max-w-md">
              Use *italics* for actions and **bold** for emphasis. The AI will remember your conversation.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex animate-fade-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[75%] ${msg.role === 'user' ? 'message-user' : 'message-assistant'}`}>
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-serif font-semibold text-gold-400">{character.name}</span>
                  {msg.model_used && (
                    <span className="text-[10px] text-cream-500/50 bg-navy-800/50 px-1.5 py-0.5 rounded">
                      {msg.model_used}
                    </span>
                  )}
                </div>
              )}
              <MarkdownRenderer content={msg.content} />
              <div className={`text-[10px] text-cream-500/40 mt-1.5 ${msg.role === 'user' ? 'text-right' : ''}`}>
                {formatTime(msg.created_at)}
              </div>
            </div>
          </div>
        ))}

        {isGenerating && (
          <div className="flex justify-start animate-fade-in">
            <div className="message-assistant">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-serif font-semibold text-gold-400">{character.name}</span>
              </div>
              <WritingIndicator />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gold-500/12 bg-navy-950/80 backdrop-blur-md">
        <div className="flex items-end gap-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write your message... (*italics* for actions, **bold** for emphasis)"
              className="input-field-glow resize-none text-sm pr-4 min-h-[44px] max-h-[120px]"
              rows={1}
              disabled={isGenerating}
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isGenerating}
            className="btn-primary p-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-cream-500/30 text-center mt-2">
          Enter to send &middot; Shift+Enter for new line
        </p>
      </div>

      {/* Memory Bank Drawer */}
      <MemoryBank
        userId={userId}
        chatId={chat.id}
        isOpen={memoryBankOpen}
        onClose={() => setMemoryBankOpen(false)}
        memoryVersion={memoryVersion}
      />
    </div>
  );
}
