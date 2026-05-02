import { useState } from 'react';
import { supabase } from './lib/supabase';
export default function CreateCharacter({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState('');
  const [greeting, setGreeting] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { error } = await supabase
      .from('characters')
      .insert([{ name, greeting }]);

    if (error) {
      console.error(error);
      alert('Error creating character!');
    } else {
      setName('');
      setGreeting('');
      // This tells your App.tsx to stop showing the 'create' screen
      onCreated(); 
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-[#1a1412] border border-[#3d2b1f] rounded-lg shadow-xl">
      <h2 className="text-2xl font-serif text-[#d4af37] mb-6">Create New Character</h2>
      <form onSubmit={handleCreate} className="space-y-4">
        <div>
          <label className="block text-[#f5f5dc] mb-2">Name</label>
          <input 
            className="w-full p-3 bg-[#2a1d15] border border-[#3d2b1f] text-[#f5f5dc] rounded outline-none focus:border-[#d4af37]"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-[#f5f5dc] mb-2">Greeting Message</label>
          <textarea 
            className="w-full p-3 bg-[#2a1d15] border border-[#3d2b1f] text-[#f5f5dc] rounded outline-none focus:border-[#d4af37]"
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="w-full py-3 bg-[#d4af37] text-[#1a1412] font-bold rounded hover:bg-[#b8962e] transition-colors">
          Breathe Life into Character
        </button>
      </form>
    </div>
  );
}