import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Search, User, Settings, LogOut, X } from 'lucide-react';

export default function ExplorerView({ onSelectCharacter }: { onSelectCharacter: (id: string) => void }) {
  const [characters, setCharacters] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const currentUsername = "Archivist01"; // Placeholder for your username

  useEffect(() => {
    async function fetchCharacters() {
      const { data } = await supabase.from('characters').select('*');
      if (data) setCharacters(data);
    }
    fetchCharacters();
  }, []);

  const filteredCharacters = characters.filter(char => 
    char.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 w-full relative min-h-screen">
      
      {/* PROFILE SIDEBAR (History & Settings) */}
      <div className={`fixed top-0 left-0 h-full w-80 bg-[#1a1412] border-r border-[#3d2b1f] z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${isProfileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-[#f5f5dc] text-3xl font-['Anton'] uppercase tracking-widest glow-text">History</h2>
            <button onClick={() => setIsProfileOpen(false)} className="text-[#8b7355] hover:text-[#f5f5dc]">
              <X size={28} />
            </button>
          </div>

          <div className="flex-grow overflow-y-auto space-y-4">
            <p className="text-[#8b7355] text-xs uppercase tracking-widest opacity-60">Recent Chats</p>
            <div className="p-4 bg-[#2a1d15] rounded-xl border border-[#3d2b1f] hover:border-[#f5f5dc50] transition-all cursor-pointer">
              <p className="text-[#f5f5dc] font-medium">Michael</p>
            </div>
          </div>

          <div className="border-t border-[#3d2b1f] pt-6 space-y-6">
            <button className="flex items-center gap-4 text-[#f5f5dc] hover:glow-text transition-all w-full">
              <Settings size={22} />
              <span className="text-lg">Settings</span>
            </button>
            <button className="flex items-center gap-4 text-[#f5f5dc]/50 hover:text-red-400 transition-colors w-full">
              <LogOut size={22} />
              <span className="text-lg">Log Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* HEADER SECTION */}
      <div className="flex justify-between items-start mb-16">
        <div>
          <h2 className="text-3xl font-serif text-[#f5f5dc] opacity-80">Welcome ({currentUsername}),</h2>
          <h1 className="text-7xl font-serif text-[#d4af37] glow-text mt-2">Characters:</h1>
        </div>

        <div className="flex flex-col items-end gap-8">
          {/* Top-Right Profile Icon */}
          <button onClick={() => setIsProfileOpen(true)} className="flex items-center gap-4 group">
            <span className="text-[#f5f5dc] text-xl group-hover:text-[#d4af37] transition-colors">{currentUsername}</span>
            <div className="p-2 bg-[#2a1d15] border-2 border-[#8b7355] rounded-full group-hover:border-[#f5f5dc] transition-all">
              <User className="text-[#f5f5dc]" size={32} />
            </div>
          </button>

          {/* Search Bar on Right Side */}
          <div className="relative w-80">
            <input 
              type="text"
              placeholder="Search..."
              className="w-full pl-12 pr-4 p-3 bg-[#1a1412] border border-[#3d2b1f] text-[#f5f5dc] rounded-full outline-none focus:border-[#f5f5dc] shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-4 top-3.5 text-[#8b7355]" size={20} />
          </div>
        </div>
      </div>

      {/* CHARACTER GRID (Aligned Squares) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-12">
        {filteredCharacters.map((char) => (
          <div key={char.id} onClick={() => onSelectCharacter(char.id)} className="cursor-pointer group flex flex-col items-center">
            <div className="aspect-square w-full bg-[#1a1412] border-4 border-[#3d2b1f] group-hover:border-[#f5f5dc] transition-all rounded-[2.5rem] overflow-hidden flex items-center justify-center shadow-2xl group-hover:-translate-y-2">
               <User className="w-24 h-24 text-[#3d2b1f] group-hover:text-[#f5f5dc]" strokeWidth={1} />
            </div>
            <div className="mt-6 text-center">
              <h3 className="text-[#f5f5dc] font-bold text-2xl mb-1 glow-text">{char.name}</h3>
              <p className="text-[#8b7355] text-sm italic">{char.greeting || "Short description goes here..."}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Overlay to dim background */}
      {isProfileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={() => setIsProfileOpen(false)} />
      )}
    </div>
  );
}