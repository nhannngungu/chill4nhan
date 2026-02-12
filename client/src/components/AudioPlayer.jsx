import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Howl } from 'howler';

const Container = styled.div`
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.7);
  padding: 15px;
  border-radius: 12px;
  color: white;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 200px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.3);
  z-index: 1000;
`;

const StatusText = styled.div`
  font-size: 12px;
  color: ${props => props.$error ? '#ff6b6b' : '#4ecdc4'};
  margin-bottom: 5px;
`;

const Button = styled.button`
  background: transparent;
  border: 1px solid white;
  color: white;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const AudioPlayer = () => {
  const [rainSound, setRainSound] = useState(null);
  const [music, setMusic] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState('Initializing...');
  const [error, setError] = useState(null);

  useEffect(() => {
    setStatus('Loading audio files...');
    
    // Fix HTML5 Audio pool exhausted warning
    Howler.autoUnlock = false; 

    const rain = new Howl({
      src: ['/assets/sounds/rain.mp3'], 
      loop: true,
      volume: 0.5,
      autoplay: false,
      html5: true, // Force HTML5 Audio to stream large files & fix decoding errors
      onload: () => console.log('Rain loaded'),
      onloaderror: (id, err) => {
        console.error('Rain load error:', err);
        // Retry with html5: false if streaming fails, but usually true is safer for long audio
        setError(`Failed to load rain sound: ${err}`);
      }
    });
    setRainSound(rain);

    const bgMusic = new Howl({
      src: ['/assets/sounds/music.mp3'],
      loop: true,
      volume: 0.3,
      html5: true, // Keep true for music
      autoplay: false,
      onload: () => {
        console.log('Music loaded');
        setStatus('Ready to chill');
      },
      onloaderror: (id, err) => {
        console.error('Music load error:', err);
        setError(`Failed to load music: ${err}`);
      }
    });
    setMusic(bgMusic);

    return () => {
      rain.unload();
      bgMusic.unload();
    };
  }, []);

  const toggleAudio = () => {
    if (!rainSound || !music) return;

    if (isPlaying) {
      rainSound.pause();
      music.pause();
      setStatus('Paused');
    } else {
      // Resume AudioContext if it was suspended (common browser policy)
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().then(() => {
          rainSound.play();
          music.play();
        });
      } else {
        rainSound.play();
        music.play();
      }
      setStatus('Playing...');
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <Container>
      <div style={{ fontWeight: 'bold' }}>🎵 Sound Control</div>
      <StatusText $error={!!error}>{error || status}</StatusText>
      <Button onClick={toggleAudio} disabled={!!error}>
        {isPlaying ? 'Pause Chill' : 'Start Chill'}
      </Button>
    </Container>
  );
};

export default AudioPlayer;
