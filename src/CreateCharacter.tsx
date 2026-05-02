import { useState } from 'react';
import { supabase } from './supabase';

export default function CreateCharacter() {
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
      alert('Character Created!');
      setName('');
      setGreeting('');
    }
  };

  // The "Old Money" Typography
  const fontStyle = {
    fontFamily: '"Baskerville Old Face", Baskerville, "Garamond", "Georgia", serif',
    WebkitFontSmoothing: 'antialiased',
  };

  const inputStyle = {
    ...fontStyle,
    padding: '14px',
    borderRadius: '4px',
    border: '1px solid #dcb478', // Antique gold border
    background: '#f4f1ea', // Parchment/Cream paper color
    color: '#3e2e1e', // Coffee colored text
    fontSize: '17px',
    outline: 'none',
    boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
  };

  return (
    <div style={{ 
      // The Dialog Box: Vintage Wood Brown
      background: 'rgba(62, 46, 30, 0.95)', 
      padding: '50px 40px', 
      borderRadius: '8px', 
      border: '3px solid #dcb478', // Gold Accent Frame
      width: '100%',
      maxWidth: '420px',
      boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
      boxSizing: 'border-box'
    }}>
      <h1 style={{ 
        ...fontStyle, 
        color: '#fdf6e3', 
        textAlign: 'center', 
        marginBottom: '35px',
        fontSize: '28px',
        letterSpacing: '1px'
      }}>
        Craft New AI Persona
      </h1>
      
      <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
        <div>
          <label style={{ ...fontStyle, color: '#dcb478', display: 'block', marginBottom: '8px', fontSize: '15px' }}>
            Character Name
          </label>
          <input 
            placeholder="e.g. Sebastian" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ ...fontStyle, color: '#dcb478', display: 'block', marginBottom: '8px', fontSize: '15px' }}>
            Initial Greeting
          </label>
          <textarea 
            placeholder="How do they say hello?" 
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            style={{ ...inputStyle, minHeight: '130px', resize: 'none' }}
          />
        </div>

        <button type="submit" style={{ 
          ...fontStyle,
          marginTop: '10px',
          padding: '16px', 
          cursor: 'pointer', 
          // New Dark Brown/Coffee Gradient with Golden Accents
          background: 'linear-gradient(135deg, #2b1d0e 0%, #4b3621 100%)', 
          color: '#dcb478', // Golden text
          border: '1px solid #dcb478', 
          borderRadius: '4px', 
          fontWeight: 'bold',
          fontSize: '19px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
          transition: 'all 0.3s ease'
        }}
        onMouseOver={(e) => e.currentTarget.style.filter = 'brightness(1.2)'}
        onMouseOut={(e) => e.currentTarget.style.filter = 'brightness(1.0)'}
        >
          Save Character
        </button>
      </form>
    </div>
  );
}