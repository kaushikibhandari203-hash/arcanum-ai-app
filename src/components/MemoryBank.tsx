import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { MemoryEntry } from '../types';
import { Pin, Brain, Plus, X, Trash2 } from 'lucide-react';

interface MemoryBankProps {
  userId: string;
  chatId?: string;
  isOpen: boolean;
  onClose: () => void;
  memoryVersion?: number;
}

export function MemoryBank({ userId, chatId, isOpen, onClose, memoryVersion = 0 }: MemoryBankProps) {
  const [pinnedLore, setPinnedLore] = useState<MemoryEntry[]>([]);
  const [recentFacts, setRecentFacts] = useState<MemoryEntry[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState<{ content: string; category: 'pinned_lore' | 'recent_fact' }>({ content: '', category: 'pinned_lore' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) fetchMemories();
  }, [isOpen, userId, chatId, memoryVersion]);

  const fetchMemories = async () => {
    setLoading(true);
    const query = supabase
      .from('memory_entries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    const { data } = await query;
    if (data) {
      setPinnedLore(data.filter((e: MemoryEntry) => e.category === 'pinned_lore'));
      setRecentFacts(data.filter((e: MemoryEntry) => e.category === 'recent_fact'));
    }
    setLoading(false);
  };

  const addMemory = async () => {
    if (!newEntry.content.trim()) return;
    await supabase.from('memory_entries').insert({
      user_id: userId,
      chat_id: chatId || null,
      content: newEntry.content.trim(),
      category: newEntry.category,
      source: 'manual',
    });
    setNewEntry({ content: '', category: 'pinned_lore' });
    setShowAddForm(false);
    fetchMemories();
  };

  const deleteMemory = async (id: string) => {
    await supabase.from('memory_entries').delete().eq('id', id);
    fetchMemories();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-96 max-w-[90vw] glass-panel z-50 flex flex-col animate-slide-in shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gold-500/15">
          <div className="flex items-center gap-3">
            <Brain className="w-5 h-5 text-gold-400" />
            <h2 className="font-serif text-xl font-semibold text-cream-100">Memory Bank</h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Add Memory */}
        <div className="px-6 py-4 border-b border-gold-500/10">
          {showAddForm ? (
            <div className="space-y-3 animate-fade-in">
              <textarea
                value={newEntry.content}
                onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                placeholder="Enter a fact or lore to remember..."
                className="input-field resize-none text-sm"
                rows={3}
                autoFocus
              />
              <div className="flex gap-2">
                <select
                  value={newEntry.category}
                  onChange={(e) => setNewEntry({ ...newEntry, category: e.target.value as 'pinned_lore' | 'recent_fact' })}
                  className="input-field text-sm py-2"
                >
                  <option value="pinned_lore">Pinned Lore</option>
                  <option value="recent_fact">Recent Fact</option>
                </select>
                <button onClick={addMemory} className="btn-primary text-sm whitespace-nowrap">
                  Save
                </button>
                <button onClick={() => setShowAddForm(false)} className="btn-ghost text-sm">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 text-sm text-gold-400 hover:text-gold-300 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Memory
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Pinned Lore */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Pin className="w-4 h-4 text-gold-500" />
                  <h3 className="font-serif text-sm font-semibold text-gold-400 uppercase tracking-wider">
                    Pinned Lore
                  </h3>
                  <span className="text-xs text-cream-500 ml-auto">{pinnedLore.length}</span>
                </div>
                {pinnedLore.length === 0 ? (
                  <p className="text-sm text-cream-500/60 italic pl-6">
                    No pinned lore yet. Add important world-building details here.
                  </p>
                ) : (
                  <div className="space-y-2 pl-6">
                    {pinnedLore.map((entry) => (
                      <div
                        key={entry.id}
                        className="group flex items-start gap-2 p-3 rounded-lg bg-navy-900/40 border border-gold-500/8 hover:border-gold-500/20 transition-all"
                      >
                        <p className="text-sm text-cream-200 flex-1 leading-relaxed">{entry.content}</p>
                        <button
                          onClick={() => deleteMemory(entry.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-cream-500 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Recent Facts */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-4 h-4 text-gold-500" />
                  <h3 className="font-serif text-sm font-semibold text-gold-400 uppercase tracking-wider">
                    Recent Facts
                  </h3>
                  <span className="text-xs text-cream-500 ml-auto">{recentFacts.length}</span>
                </div>
                {recentFacts.length === 0 ? (
                  <p className="text-sm text-cream-500/60 italic pl-6">
                    No recent facts. These are auto-captured during conversations.
                  </p>
                ) : (
                  <div className="space-y-2 pl-6">
                    {recentFacts.map((entry) => (
                      <div
                        key={entry.id}
                        className="group flex items-start gap-2 p-3 rounded-lg bg-navy-900/30 border border-gold-500/5 hover:border-gold-500/15 transition-all"
                      >
                        <p className="text-sm text-cream-300 flex-1 leading-relaxed">{entry.content}</p>
                        <button
                          onClick={() => deleteMemory(entry.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-cream-500 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </>
  );
}
