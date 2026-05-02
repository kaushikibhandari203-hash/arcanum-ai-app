import CreateCharacter from './CreateCharacter';

function App() {
  const appContainerStyle = {
    height: '100vh',
    width: '100vw',
    margin: 0,
    display: 'flex',
    justifyContent: 'flex-start', 
    alignItems: 'center',
    paddingLeft: '6%', 
    // This looks for the image you just put in the new public folder
    backgroundImage: "url('/background.png')", 
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };

  return (
    <div style={appContainerStyle}>
      <CreateCharacter />
    </div>
  );
}

export default App;