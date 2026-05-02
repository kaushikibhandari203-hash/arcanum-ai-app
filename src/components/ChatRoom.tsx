import { useState, useEffect } from 'react'; 
import { supabase } from '../lib/supabase';

export default function ChatRoom({ characterId }: { characterId: string }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');

  // 1. Fetch chat history so the AI "remembers" the conversation
  useEffect(() => {
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('character_id', characterId)
        .order('created_at', { ascending: true });
      if (data) setMessages(data); 
    };
    fetchMessages();
  }, [characterId]);

  // 2. Send your message to the database
  const sendMessage = async () => {
    if (!input.trim()) return;

    const { error } = await supabase.from('messages').insert({ 
      character_id: characterId, 
      content: input, 
      role: 'user' 
    });

    if (!error) {
      setInput('');
      // Refresh messages to show the new one
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('character_id', characterId)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
    }
  };

  return (
    <div className="max-w-3xl mx-auto h-[85vh] flex flex-col bg-[#1a1412] p-6 rounded-lg border border-[#3d2b1f] shadow-2xl">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scrollbar-thin scrollbar-thumb-[#d4af37]">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-xl ${
              msg.role === 'user' 
                ? 'bg-[#3d2b1f] border-r-4 border-[#d4af37] text-[#f5f5dc]' 
                : 'bg-[#2a1d15] border-l-4 border-[#d4af37] text-[#f5f5dc]'
            }`}>
              <p className={msg.content.startsWith('*') ? 'italic text-[#d4af37] opacity-90' : 'leading-relaxed'}>
                {msg.content}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="flex gap-3 border-t border-[#3d2b1f] pt-4">
        <input 
          className="flex-1 p-4 bg-[#2a1d15] border border-[#3d2b1f] rounded-md text-[#f5f5dc] focus:border-[#d4af37] outline-none transition-all placeholder:text-[#3d2b1f]"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Write your story (use * for actions)..."
        />
        <button 
          onClick={sendMessage} 
          className="px-8 bg-[#d4af37] text-[#1a1412] font-bold rounded-md hover:bg-[#b8962e] active:scale-95 transition-all shadow-lg"
        >
          SEND
        </button>
      </div>
    </div>
  );
}