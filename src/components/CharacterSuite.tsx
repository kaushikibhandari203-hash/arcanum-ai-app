import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Character } from '../types';
import { Plus, User, Trash2, CreditCard as Edit3, X, Save, Sparkles, MessageSquare } from 'lucide-react';

interface CharacterSuiteProps {
  userId: string;
  onStartChat: (character: Character) => void;
}

const TRAIT_OPTIONS = [
  'Witty', 'Mysterious', 'Gentle', 'Fierce', 'Cunning',
  'Noble', 'Playful', 'Stoic', 'Charming', 'Melancholic',
  'Sarcastic', 'Warm', 'Cold', 'Eloquent', 'Blunt',
];

export function CharacterSuite({ userId, onStartChat }: CharacterSuiteProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    description: '',
    system_prompt: '',
    speaking_style: '',
    personality_traits: [] as string[],
    avatar_url: '',
  });

  useEffect(() => {
    fetchCharacters();
  }, [userId]);

  const fetchCharacters = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('characters')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    if (data) setCharacters(data);
    setLoading(false);
  };

  const resetForm = () => {
    setForm({ name: '', description: '', system_prompt: '', speaking_style: '', personality_traits: [], avatar_url: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const saveCharacter = async () => {
    if (!form.name.trim() || !form.system_prompt.trim()) return;

    if (editingId) {
      await supabase
        .from('characters')
        .update({
          name: form.name.trim(),
          description: form.description.trim(),
          system_prompt: form.system_prompt.trim(),
          speaking_style: form.speaking_style.trim(),
          personality_traits: form.personality_traits,
          avatar_url: form.avatar_url.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingId);
    } else {
      await supabase.from('characters').insert({
        user_id: userId,
        name: form.name.trim(),
        description: form.description.trim(),
        system_prompt: form.system_prompt.trim(),
        speaking_style: form.speaking_style.trim(),
        personality_traits: form.personality_traits,
        avatar_url: form.avatar_url.trim(),
      });
    }

    resetForm();
    fetchCharacters();
  };

  const editCharacter = (char: Character) => {
    setForm({
      name: char.name,
      description: char.description,
      system_prompt: char.system_prompt,
      speaking_style: char.speaking_style,
      personality_traits: char.personality_traits || [],
      avatar_url: char.avatar_url,
    });
    setEditingId(char.id);
    setShowForm(true);
  };

  const deleteCharacter = async (id: string) => {
    await supabase.from('characters').delete().eq('id', id);
    fetchCharacters();
  };

  const toggleTrait = (trait: string) => {
    setForm((prev) => ({
      ...prev,
      personality_traits: prev.personality_traits.includes(trait)
        ? prev.personality_traits.filter((t) => t !== trait)
        : [...prev.personality_traits, trait],
    }));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gold-500/12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-cream-100">Character Suite</h1>
            <p className="text-sm text-cream-400 mt-1">Craft personas with distinct voices and memories</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Character
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {showForm ? (
          <div className="p-6 max-w-3xl mx-auto animate-fade-in">
            <div className="glass-panel rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-cream-100">
                  {editingId ? 'Edit Character' : 'Create Character'}
                </h2>
                <button onClick={resetForm} className="btn-ghost p-2 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-cream-300 mb-1.5">Character Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Lady Ashford, The Wanderer..."
                  className="input-field"
                />
              </div>

              {/* Avatar URL */}
              <div>
                <label className="block text-sm font-medium text-cream-300 mb-1.5">Avatar URL <span className="text-cream-500">(optional)</span></label>
                <input
                  type="text"
                  value={form.avatar_url}
                  onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                  placeholder="https://example.com/avatar.jpg"
                  className="input-field"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-cream-300 mb-1.5">Description / Backstory</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="A brief history and description of this character..."
                  className="input-field resize-none"
                  rows={3}
                />
              </div>

              {/* System Prompt */}
              <div>
                <label className="block text-sm font-medium text-cream-300 mb-1.5">
                  System Prompt
                  <span className="text-gold-400 ml-2 flex items-center gap-1 inline-flex">
                    <Sparkles className="w-3.5 h-3.5" /> Core behavior
                  </span>
                </label>
                <textarea
                  value={form.system_prompt}
                  onChange={(e) => setForm({ ...form, system_prompt: e.target.value })}
                  placeholder="You are [character name], a [brief identity]. You speak in [style]. You always [behavior]. You never [restriction]..."
                  className="input-field resize-none font-mono text-sm"
                  rows={6}
                />
              </div>

              {/* Speaking Style */}
              <div>
                <label className="block text-sm font-medium text-cream-300 mb-1.5">Speaking Style</label>
                <input
                  type="text"
                  value={form.speaking_style}
                  onChange={(e) => setForm({ ...form, speaking_style: e.target.value })}
                  placeholder="e.g. Formal Victorian, Casual modern, Poetic..."
                  className="input-field"
                />
              </div>

              {/* Personality Traits */}
              <div>
                <label className="block text-sm font-medium text-cream-300 mb-2">Personality Traits</label>
                <div className="flex flex-wrap gap-2">
                  {TRAIT_OPTIONS.map((trait) => (
                    <button
                      key={trait}
                      onClick={() => toggleTrait(trait)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                        form.personality_traits.includes(trait)
                          ? 'bg-gold-500/20 border-gold-500/40 text-gold-300'
                          : 'bg-navy-900/40 border-gold-500/10 text-cream-400 hover:border-gold-500/25'
                      }`}
                    >
                      {trait}
                    </button>
                  ))}
                </div>
              </div>

              {/* Save */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveCharacter}
                  disabled={!form.name.trim() || !form.system_prompt.trim()}
                  className="btn-primary flex items-center gap-2 disabled:opacity-40"
                >
                  <Save className="w-4 h-4" />
                  {editingId ? 'Update Character' : 'Create Character'}
                </button>
                <button onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
              </div>
            ) : characters.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-navy-800 border border-gold-500/20 flex items-center justify-center mb-5">
                  <User className="w-10 h-10 text-gold-400" />
                </div>
                <h3 className="font-serif text-xl text-cream-200 mb-2">No characters yet</h3>
                <p className="text-sm text-cream-400 max-w-md mb-6">
                  Create your first character to begin. Define their personality, voice, and backstory.
                </p>
                <button
                  onClick={() => { resetForm(); setShowForm(true); }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Your First Character
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {characters.map((char) => (
                  <div
                    key={char.id}
                    className="glass-panel-hover rounded-xl p-5 group animate-fade-in"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      {char.avatar_url ? (
                        <img src={char.avatar_url} alt={char.name} className="w-14 h-14 rounded-full object-cover gold-border" />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-navy-800 border border-gold-500/20 flex items-center justify-center flex-shrink-0">
                          <User className="w-7 h-7 text-gold-400" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-lg font-semibold text-cream-100 truncate">{char.name}</h3>
                        {char.speaking_style && (
                          <p className="text-xs text-gold-400 mt-0.5">{char.speaking_style}</p>
                        )}
                      </div>
                    </div>

                    {char.description && (
                      <p className="text-sm text-cream-300 line-clamp-2 mb-3 leading-relaxed">{char.description}</p>
                    )}

                    {char.personality_traits && char.personality_traits.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {char.personality_traits.slice(0, 5).map((trait) => (
                          <span
                            key={trait}
                            className="px-2 py-0.5 rounded-full text-[11px] bg-gold-500/10 border border-gold-500/15 text-gold-300"
                          >
                            {trait}
                          </span>
                        ))}
                        {char.personality_traits.length > 5 && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] text-cream-500">
                            +{char.personality_traits.length - 5}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-3 border-t border-gold-500/10">
                      <button
                        onClick={() => onStartChat(char)}
                        className="btn-primary text-sm flex items-center gap-1.5 py-2 flex-1 justify-center"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Chat
                      </button>
                      <button
                        onClick={() => editCharacter(char)}
                        className="btn-ghost p-2 rounded-lg text-cream-400 hover:text-gold-400"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteCharacter(char.id)}
                        className="btn-ghost p-2 rounded-lg text-cream-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
