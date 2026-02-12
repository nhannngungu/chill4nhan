import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { Howl } from 'howler';

// Sounds
const sounds = { 
  jump: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'], volume: 0.3 }),
  score: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3'], volume: 0.3 }),
  hit: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3'], volume: 0.4 }),
};

const GameArea = styled.div`
  width: 100%;
  height: 500px;
  background: #70c5ce;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  cursor: pointer;
  user-select: none;
`;

const Background = styled.div`
  position: absolute;
  bottom: 100px;
  width: 100%;
  height: 200px;
  background: 
    radial-gradient(circle at 20% 100%, #87ceeb 50px, transparent 50px),
    radial-gradient(circle at 50% 100%, #87ceeb 80px, transparent 80px),
    radial-gradient(circle at 80% 100%, #87ceeb 60px, transparent 60px);
  opacity: 0.5;
`;

const moveGround = keyframes`
  from { background-position: 0 0; }
  to { background-position: -48px 0; }
`;

const Ground = styled.div`
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 100px;
  background: #ded895;
  border-top: 4px solid #73bf2e;
  z-index: 10;
  &::before {
    content: '';
    position: absolute;
    top: 0;
    width: 100%;
    height: 100%;
    background-image: linear-gradient(45deg, #73bf2e 25%, transparent 25%, transparent 50%, #73bf2e 50%, #73bf2e 75%, transparent 75%, transparent);
    background-size: 24px 24px;
    animation: ${moveGround} 0.5s linear infinite;
    animation-play-state: ${props => props.playing ? 'running' : 'paused'};
  }
`;

const Bird = styled.div`
  position: absolute;
  left: 50px;
  top: ${props => props.y}px;
  width: 34px;
  height: 24px;
  background: #f1c40f;
  border-radius: 12px;
  transform: rotate(${props => props.rotation}deg);
  z-index: 20;
  transition: transform 0.1s;
  &::before { /* Eye */
    content: ''; position: absolute; top: 4px; right: 6px; width: 6px; height: 6px; background: #fff; border-radius: 50%;
  }
  &::after { /* Beak */
    content: ''; position: absolute; top: 8px; right: -8px; width: 12px; height: 8px; background: #e67e22; border-radius: 0 4px 4px 0;
  }
`;

const Wing = styled.div`
  position: absolute;
  top: 8px;
  left: 4px;
  width: 16px;
  height: 12px;
  background: #fff;
  border-radius: 8px;
  transform-origin: left center;
  animation: ${keyframes`
    0%, 100% { transform: rotate(0); }
    50% { transform: rotate(-40deg); }
  `} 0.2s infinite;
  animation-play-state: ${props => props.playing ? 'running' : 'paused'};
`;

const PipeContainer = styled.div`
  position: absolute;
  left: ${props => props.x}px;
  width: 52px;
  height: 100%;
  z-index: 5;
`;

const Pipe = styled.div`
  position: absolute;
  width: 52px;
  background: #73bf2e;
  border: 4px solid #543847;
  &::before { /* Pipe Rim */
    content: '';
    position: absolute;
    width: 60px;
    height: 20px;
    background: #73bf2e;
    border: 4px solid #543847;
    left: -8px;
    ${props => props.type === 'top' ? 'bottom: -4px;' : 'top: -4px;'}
  }
`;

const ScoreBoard = styled.div`
  position: absolute;
  top: 50px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 60px;
  color: white;
  text-shadow: 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000;
  z-index: 100;
  font-family: 'Arial Black', sans-serif;
`;

const Overlay = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  z-index: 200;
`;

const FlappyCup = () => {
  const [gameState, setGameState] = useState('START'); // START, PLAYING, OVER
  const [score, setScore] = useState(0);
  const [birdY, setBirdY] = useState(250);
  const [rotation, setRotation] = useState(0);
  const [pipes, setPipes] = useState([]);
  
  const stateRef = useRef({
    birdY: 250,
    velocity: 0,
    pipes: [],
    score: 0,
    rotation: 0,
    lastPipe: 0
  });

  const requestRef = useRef();
  const gravity = 0.45;
  const jumpStrength = -7;

  const startGame = () => {
    stateRef.current = {
      birdY: 250,
      velocity: 0,
      pipes: [],
      score: 0,
      rotation: 0,
      lastPipe: Date.now()
    };
    setScore(0);
    setBirdY(250);
    setRotation(0);
    setPipes([]);
    setGameState('PLAYING');
  };

  const jump = () => {
    if (gameState === 'PLAYING') {
      stateRef.current.velocity = jumpStrength;
      sounds.jump.play();
    } else if (gameState !== 'PLAYING') {
      startGame();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        jump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  const update = () => {
    if (gameState !== 'PLAYING') return;
    const state = stateRef.current;

    // Physics
    state.birdY += state.velocity;
    state.velocity += gravity;
    state.rotation = Math.min(state.rotation + 2.5, 90);

    // Ground/Ceiling collision
    if (state.birdY < 0 || state.birdY > 376) {
      setGameState('OVER');
      sounds.hit.play();
      return;
    }

    // Pipe Spawning
    if (Date.now() - state.lastPipe > 1800) {
      const gapTop = 100 + Math.random() * 150;
      state.pipes.push({
        x: 600,
        gapTop: gapTop,
        passed: false
      });
      state.lastPipe = Date.now();
    }

    // Pipe Movement & Collision
    state.pipes.forEach(pipe => {
      pipe.x -= 3;

      // Score
      if (!pipe.passed && pipe.x < 50) {
        pipe.passed = true;
        state.score += 1;
        setScore(state.score);
        sounds.score.play();
      }

      // Collision
      if (pipe.x < 84 && pipe.x > 16) {
        if (state.birdY < pipe.gapTop || state.birdY > pipe.gapTop + 120 - 24) {
          setGameState('OVER');
          sounds.hit.play();
        }
      }
    });

    // Cleanup pipes
    state.pipes = state.pipes.filter(p => p.x > -60);

    setBirdY(state.birdY);
    setRotation(state.rotation);
    setPipes([...state.pipes]);
    
    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(update);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  return (
    <GameArea onMouseDown={jump}>
      <Background />
      <ScoreBoard>{score}</ScoreBoard>
      
      {pipes.map((pipe, i) => (
        <PipeContainer key={i} x={pipe.x}>
          <Pipe type="top" style={{ height: pipe.gapTop, top: 0 }} />
          <Pipe type="bottom" style={{ height: 500 - pipe.gapTop - 120, top: pipe.gapTop + 120 }} />
        </PipeContainer>
      ))}

      <Bird y={birdY} rotation={rotation}>
        <Wing playing={gameState === 'PLAYING'} />
      </Bird>

      <Ground playing={gameState === 'PLAYING'} />

      {gameState === 'START' && (
        <Overlay>
          <h1 style={{fontSize: 48, marginBottom: 20}}>FLAPPY BARISTA</h1>
          <p style={{fontSize: 20}}>Press Space or Click to Flap</p>
        </Overlay>
      )}

      {gameState === 'OVER' && (
        <Overlay>
          <h1 style={{fontSize: 48, color: '#e74c3c'}}>GAME OVER</h1>
          <p style={{fontSize: 32}}>Score: {score}</p>
          <button 
            onClick={startGame}
            style={{
              marginTop: 20,
              padding: '10px 30px',
              fontSize: 20,
              background: '#f1c40f',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Restart
          </button>
        </Overlay>
      )}
    </GameArea>
  );
};

export default FlappyCup;