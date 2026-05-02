import { useState } from 'react';
import ExploreView from './components/ExplorerView';
import ChatRoom from './components/ChatRoom';
import CreateCharacter from './CreateCharacter';

export default function App() {
  const [view, setView] = useState<'explore' | 'create' | 'chat'>('explore');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#1a1412] text-[#f5f5dc] font-serif">
      {/* Sidebar Navigation */}
      <nav className="fixed left-0 top-0 h-full w-20 border-r border-[#3d2b1f] flex flex-col items-center py-8 gap-10">
        <button onClick={() => setView('explore')} title="Explore">🏰</button>
        <button onClick={() => setView('create')} title="Create">📜</button>
      </nav>

      {/* Main Content Area */}
      <main className="ml-20 p-8">
        {view === 'explore' && (
          <ExploreView onSelectCharacter={(id) => {
            setSelectedCharacterId(id);
            setView('chat');
          }} />
        )}
        {view === 'create' && <CreateCharacter onCreated={() => setView('explore')} />}
        {view === 'chat' && selectedCharacterId && (
          <ChatRoom characterId={selectedCharacterId} />
        )}
      </main>
    </div>
  );
}