import React from 'react';
import { SocketProvider } from './context/SocketContext';
import GlobalStyle from './GlobalStyle';
import AudioPlayer from './components/AudioPlayer';
import WindowView from './components/WindowView';
import BaristaNode from './components/BaristaNode';
import YoutubeWidget from './components/YoutubeWidget';

function App() {
  return (
    <SocketProvider>
      <GlobalStyle />
      {/* Chill Mode: Only Background & Music */}
      <WindowView />
      {/* Barista Node: 10 Protocols on the Right */}
      <BaristaNode />
      <AudioPlayer />
      <YoutubeWidget />
    </SocketProvider>
  );
}

export default App;
