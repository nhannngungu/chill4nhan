import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { Howl } from 'howler';

// Sounds
const sounds = {
  gate: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3'], volume: 0.3 }),
  evolve: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'], volume: 0.5 }),
  fail: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3'], volume: 0.4 }),
  start: new Howl({ src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'], volume: 0.3 }),
};

const shake = keyframes`
  0% { transform: translate(1px, 1px) rotate(0deg); }
  10% { transform: translate(-1px, -2px) rotate(-1deg); }
  20% { transform: translate(-3px, 0px) rotate(1deg); }
  30% { transform: translate(3px, 2px) rotate(0deg); }
  40% { transform: translate(1px, -1px) rotate(1deg); }
  50% { transform: translate(-1px, 2px) rotate(-1deg); }
  60% { transform: translate(-3px, 1px) rotate(0deg); }
  70% { transform: translate(3px, 1px) rotate(-1deg); }
  80% { transform: translate(-1px, -1px) rotate(1deg); }
  90% { transform: translate(1px, 2px) rotate(0deg); }
  100% { transform: translate(1px, -2px) rotate(-1deg); }
`;

const evolveEffect = keyframes`
  0% { transform: scale(1); filter: brightness(1); }
  50% { transform: scale(1.5); filter: brightness(3) blur(5px); }
  100% { transform: scale(1); filter: brightness(1); }
`;

const motionBlur = keyframes`
  0% { opacity: 0.5; transform: translateZ(-10px); }
  100% { opacity: 0; transform: translateZ(-50px) scale(0.8); }
`;

const GameArea = styled.div`
  width: 600px;
  height: 400px;
  background: #000;
  position: relative;
  overflow: hidden;
  border: 4px solid #4ecdc4;
  border-radius: 12px;
  cursor: pointer;
  font-family: 'Courier New', monospace;
  perspective: ${props => props.fov}px;
  ${props => props.shaking && css`animation: ${shake} 0.5s;`}
`;

const World = styled.div`
  position: absolute;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateX(25deg) translateY(-20px) translateZ(${props => props.zoom}px);
  transition: transform 0.5s ease-out;
`;

const Floor = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 2000px;
  height: 5000px;
  background: 
    linear-gradient(#2d3436 2px, transparent 2px),
    linear-gradient(90deg, #2d3436 2px, transparent 2px),
    #1a1a2e;
  background-size: 100px 100px;
  transform: translate(-50%, -10%) rotateX(90deg) translateY(${props => props.offset}px);
  z-index: 1;
`;

const LaneLine = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 300px;
  height: 5000px;
  border-left: 4px dashed rgba(78, 205, 196, 0.3);
  border-right: 4px dashed rgba(78, 205, 196, 0.3);
  transform: translate(-50%, -10%) rotateX(90deg) translateY(${props => props.offset}px);
  z-index: 2;
  &::before {
    content: '';
    position: absolute;
    left: 100px;
    height: 100%;
    border-left: 2px dashed rgba(78, 205, 196, 0.1);
  }
  &::after {
    content: '';
    position: absolute;
    right: 100px;
    height: 100%;
    border-left: 2px dashed rgba(78, 205, 196, 0.1);
  }
`;

const CharacterWrapper = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(${props => (props.lane - 1) * 100 - 50}px) translateZ(50px);
  width: 100px;
  height: 120px;
  transition: transform 0.2s ease-out;
  z-index: 100;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  ${props => props.evolving && css`animation: ${evolveEffect} 0.5s ease-out;`}
`;

const EnergyBarContainer = styled.div`
  width: 60px;
  height: 6px;
  background: rgba(0,0,0,0.5);
  border: 1px solid #4ecdc4;
  border-radius: 3px;
  margin-bottom: 10px;
  overflow: hidden;
`;

const EnergyProgress = styled.div`
  width: ${props => props.percent}%;
  height: 100%;
  background: ${props => props.percent > 0 ? '#4ecdc4' : '#ff4757'};
  transition: width 0.3s;
`;

// 1. The Primal (Giai đoạn 1)
const Primal3D = styled.div`
  width: 40px;
  height: 50px;
  background: #5d4037;
  border-radius: 10px;
  position: relative;
  transform: rotateX(-10deg); /* Khòm lưng */
  &::before { /* Head */
    content: ''; position: absolute; top: -15px; left: 5px; width: 30px; height: 30px;
    background: #3e2723; border-radius: 50%;
  }
  &::after { /* Bone/Branch */
    content: ''; position: absolute; right: -15px; top: 10px; width: 8px; height: 35px;
    background: #e0e0e0; border-radius: 4px; transform: rotate(20deg);
    box-shadow: 2px 2px 0 #bdbdbd;
  }
  .loincloth {
    position: absolute; bottom: 0; width: 100%; height: 15px; background: #795548; clip-path: polygon(0 0, 100% 0, 80% 100%, 20% 100%);
  }
`;

// 2. The Hunter (Giai đoạn 2)
const Hunter3D = styled.div`
  width: 42px;
  height: 65px;
  background: #8d6e63;
  border-radius: 5px;
  position: relative;
  &::before { /* Head & Hair */
    content: ''; position: absolute; top: -25px; left: 6px; width: 30px; height: 30px;
    background: #3e2723; border-radius: 50%;
    box-shadow: 0 5px 0 #212121; /* Hair */
  }
  &::after { /* Spear */
    content: ''; position: absolute; right: -12px; top: -10px; width: 4px; height: 80px;
    background: #5d4037; border-radius: 2px;
  }
  .spearhead {
    position: absolute; right: -15px; top: -15px; width: 10px; height: 15px; background: #9e9e9e; clip-path: polygon(50% 0, 100% 100%, 0 100%);
  }
`;

// 3. The Warrior (Giai đoạn 3)
const Warrior3D = styled.div`
  width: 45px;
  height: 70px;
  background: #455a64; /* Chainmail/Armor */
  border-radius: 3px;
  position: relative;
  border: 2px solid #37474f;
  &::before { /* Helmet */
    content: ''; position: absolute; top: -28px; left: 5px; width: 35px; height: 35px;
    background: #78909c; border-radius: 50% 50% 0 0;
  }
  &::after { /* Sword */
    content: ''; position: absolute; right: -15px; top: 10px; width: 8px; height: 50px;
    background: #cfd8dc; border-radius: 2px; border: 1px solid #90a4ae;
  }
  .shield {
    position: absolute; left: -25px; top: 15px; width: 30px; height: 40px; background: #5d4037; border: 3px solid #b0bec5; border-radius: 5px;
  }
`;

// 4. The Executive (Giai đoạn 4)
const Executive3D = styled.div`
  width: 40px;
  height: 75px;
  background: #263238; /* Suit */
  border-radius: 2px;
  position: relative;
  &::before { /* Shirt & Tie */
    content: ''; position: absolute; top: 0; left: 10px; width: 20px; height: 25px;
    background: #fff; clip-path: polygon(0 0, 100% 0, 50% 100%);
  }
  .tie {
    position: absolute; top: 0; left: 18px; width: 4px; height: 20px; background: #c62828;
  }
  &::after { /* Briefcase */
    content: ''; position: absolute; right: -25px; top: 40px; width: 25px; height: 20px;
    background: #3e2723; border-radius: 2px;
  }
`;

// 5. The Neo-Human (Giai đoạn 5)
const NeoHuman3D = styled.div`
  width: 40px;
  height: 70px;
  background: #000;
  border: 2px solid #00e5ff;
  box-shadow: 0 0 15px #00e5ff, inset 0 0 10px #00e5ff;
  border-radius: 5px;
  position: relative;
  &::before { /* Neon Lines */
    content: ''; position: absolute; width: 100%; height: 100%;
    background: repeating-linear-gradient(transparent, transparent 10px, rgba(0, 229, 255, 0.3) 10px, rgba(0, 229, 255, 0.3) 11px);
  }
  .hoverboard {
    position: absolute; bottom: -15px; left: -15px; width: 70px; height: 8px;
    background: #00e5ff; border-radius: 10px; box-shadow: 0 0 25px #00e5ff;
    animation: ${keyframes`0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); }`} 1s infinite;
  }
  .blur-trail {
    position: absolute; top: 0; left: 0; width: 100%; height: 100%;
    background: inherit; border: inherit; box-shadow: inherit; opacity: 0.5;
    animation: ${motionBlur} 0.2s infinite;
  }
`;

const Gate = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 300px;
  height: 150px;
  transform-style: preserve-3d;
  transform: translate(-50%, -100%) translateZ(${props => props.z}px);
  display: flex;
  z-index: 5;
`;

const GateHalf = styled.div`
  flex: 1;
  height: 100%;
  background: ${props => props.positive ? 'rgba(46, 204, 113, 0.3)' : 'rgba(231, 76, 60, 0.3)'};
  border: 4px solid ${props => props.positive ? '#2ecc71' : '#e74c3c'};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 24px;
  box-shadow: inset 0 0 20px ${props => props.positive ? '#2ecc71' : '#e74c3c'};
  text-shadow: 0 0 10px black;
`;

const HUD = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  z-index: 200;
  color: #4ecdc4;
`;

const XPContainer = styled.div`
  background: rgba(0,0,0,0.6);
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #4ecdc4;
`;

const XPBar = styled.div`
  width: 200px;
  height: 12px;
  background: rgba(255,255,255,0.1);
  border-radius: 6px;
  overflow: hidden;
  margin-top: 5px;
`;

const XPProgress = styled.div`
  width: ${props => props.percent}%;
  height: 100%;
  background: linear-gradient(90deg, #4ecdc4, #00e5ff);
  box-shadow: 0 0 10px #00e5ff;
  transition: width 0.3s ease;
`;

const Overlay = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  z-index: 1000;
  text-align: center;
`;

const EvolutionCafeRun = () => {
  const [gameState, setGameState] = useState('START');
  const [evolution, setEvolution] = useState(1);
  const [score, setScore] = useState(0);
  const [lane, setLane] = useState(1);
  const [offset, setOffset] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [evolving, setEvolving] = useState(false);
  
  const stateRef = useRef({
    lane: 1,
    offset: 0,
    gates: [],
    score: 0,
    evolution: 1,
    lastSpawn: 0,
    speed: 15,
    shaking: false,
    zoom: 0,
    fov: 600
  });

  const requestRef = useRef();
  const xpToEvolve = [0, 50, 150, 400, 1000, 2500];

  const startGame = () => {
    stateRef.current = {
      lane: 1,
      offset: 0,
      gates: [],
      score: 10,
      evolution: 1,
      lastSpawn: Date.now(),
      speed: 15,
      shaking: false,
      zoom: 0,
      fov: 600
    };
    setScore(10);
    setEvolution(1);
    setLane(1);
    setGameState('PLAYING');
    sounds.start.play();
  };

  const move = (dir) => {
    if (gameState !== 'PLAYING') return;
    const newLane = Math.max(0, Math.min(2, stateRef.current.lane + dir));
    stateRef.current.lane = newLane;
    setLane(newLane);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState === 'PLAYING') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-1);
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(1);
      } else if (gameState !== 'PLAYING' && (e.key === ' ' || e.key === 'Enter')) {
        startGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  const spawnGate = () => {
    const ops = [
      { type: 'add', val: 10, label: '+10' },
      { type: 'mul', val: 2, label: 'x2' },
      { type: 'sub', val: 5, label: '-5' },
      { type: 'div', val: 2, label: '÷2' },
      { type: 'add', val: 50, label: '+50' },
      { type: 'mul', val: 3, label: 'x3' }
    ];
    
    const leftOp = ops[Math.floor(Math.random() * ops.length)];
    let rightOp = ops[Math.floor(Math.random() * ops.length)];
    while(rightOp === leftOp) rightOp = ops[Math.floor(Math.random() * ops.length)];

    stateRef.current.gates.push({
      z: -2000,
      left: leftOp,
      right: rightOp,
      passed: false
    });
  };

  const update = () => {
    if (gameState !== 'PLAYING') return;
    const state = stateRef.current;

    state.offset += state.speed;
    setOffset(state.offset % 100);

    if (Date.now() - state.lastSpawn > 1500) {
      spawnGate();
      state.lastSpawn = Date.now();
    }

    state.gates.forEach(g => {
      g.z += state.speed;
      
      if (!g.passed && g.z > -100 && g.z < 50) {
        g.passed = true;
        const chosenOp = state.lane === 0 ? g.left : (state.lane === 2 ? g.right : null);
        
        if (chosenOp) {
          let newScore = state.score;
          if (chosenOp.type === 'add') newScore += chosenOp.val;
          if (chosenOp.type === 'mul') newScore *= chosenOp.val;
          if (chosenOp.type === 'sub') newScore -= chosenOp.val;
          if (chosenOp.type === 'div') newScore = Math.floor(newScore / chosenOp.val);
          
          const isPositive = chosenOp.type === 'add' || chosenOp.type === 'mul';
          if (isPositive) sounds.gate.play();
          else sounds.fail.play();
          
          state.score = Math.max(0, newScore);
          setScore(state.score);
          
          setShaking(true);
          setTimeout(() => setShaking(false), 500);

          let newEvo = 1;
          if (state.score >= xpToEvolve[5]) newEvo = 5;
          else if (state.score >= xpToEvolve[3]) newEvo = 4;
          else if (state.score >= xpToEvolve[2]) newEvo = 3;
          else if (state.score >= xpToEvolve[1]) newEvo = 2;
          
          if (newEvo !== state.evolution) {
            state.evolution = newEvo;
            setEvolution(newEvo);
            setEvolving(true);
            setTimeout(() => setEvolving(false), 500);
            sounds.evolve.play();

            if (newEvo === 5) {
              state.zoom = -150;
              state.fov = 850;
              state.speed = 30;
            } else {
              state.zoom = 0;
              state.fov = 600;
              state.speed = 15 + (newEvo * 3);
            }
          }

          if (state.score <= 0) setGameState('OVER');
        }
      }
    });

    state.gates = state.gates.filter(g => g.z < 500);
    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(update);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  const renderCharacter = () => {
    switch(evolution) {
      case 1: return <Primal3D><div className="loincloth"/></Primal3D>;
      case 2: return <Hunter3D><div className="spearhead"/></Hunter3D>;
      case 3: return <Warrior3D><div className="shield"/></Warrior3D>;
      case 4: return <Executive3D><div className="tie"/></Executive3D>;
      case 5: return <NeoHuman3D><div className="hoverboard"/><div className="blur-trail"/></NeoHuman3D>;
      default: return null;
    }
  };

  const getEvolutionName = () => {
    switch(evolution) {
      case 1: return "The Primal";
      case 2: return "The Hunter";
      case 3: return "The Warrior";
      case 4: return "The Executive";
      case 5: return "The Neo-Human";
      default: return "";
    }
  };

  const getXPPercent = () => {
    const currentEvoMin = xpToEvolve[evolution - 1];
    const nextEvoMax = xpToEvolve[evolution];
    if (evolution === 5) return 100;
    return Math.min(100, Math.max(0, ((score - currentEvoMin) / (nextEvoMax - currentEvoMin)) * 100));
  };

  return (
    <GameArea onMouseDown={() => {}} fov={stateRef.current.fov} shaking={shaking}>
      <HUD>
        <XPContainer>
          <div style={{fontWeight:'bold', fontSize: 14}}>{getEvolutionName()}</div>
          <XPBar><XPProgress percent={getXPPercent()} /></XPBar>
        </XPContainer>
        <div style={{fontSize: 32, fontWeight: 'bold', textShadow: '0 0 10px #4ecdc4'}}>{score}</div>
      </HUD>

      <World zoom={stateRef.current.zoom}>
        <Floor offset={offset * 50} />
        <LaneLine offset={offset * 50} />

        {stateRef.current.gates.map((g, i) => (
          <Gate key={i} z={g.z}>
            <GateHalf positive={g.left.type === 'add' || g.left.type === 'mul'}>
              <div>{g.left.label}</div>
            </GateHalf>
            <div style={{width: 100, background: 'rgba(78, 205, 196, 0.2)', border: '2px solid #4ecdc4'}} />
            <GateHalf positive={g.right.type === 'add' || g.right.type === 'mul'}>
              <div>{g.right.label}</div>
            </GateHalf>
          </Gate>
        ))}

        <CharacterWrapper lane={lane} evolving={evolving}>
          <EnergyBarContainer>
            <EnergyProgress percent={getXPPercent()} />
          </EnergyBarContainer>
          {renderCharacter()}
        </CharacterWrapper>
      </World>

      {gameState !== 'PLAYING' && (
        <Overlay>
          <h2 style={{color: '#4ecdc4', fontSize: 42, marginBottom: 10, textShadow: '0 0 20px #4ecdc4'}}>
            {gameState === 'START' ? 'HUMAN EVOLUTION RUN' : 'EXTINCTION!'}
          </h2>
          <p style={{fontSize: 18, maxWidth: '80%', marginBottom: 20}}>
            {gameState === 'START' 
              ? 'Use A/D or Arrows to snap lanes. Pass green gates to evolve!' 
              : `You reached the era of ${getEvolutionName()}`}
          </p>
          <div style={{fontSize: 48, fontWeight: 'bold', marginBottom: 30}}>Score: {score}</div>
          <button 
            onClick={startGame}
            style={{
              padding: '15px 40px',
              fontSize: 24,
              background: 'linear-gradient(45deg, #4ecdc4, #00e5ff)',
              border: 'none',
              borderRadius: '50px',
              color: '#000',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 0 20px rgba(78, 205, 196, 0.5)',
              textTransform: 'uppercase'
            }}
          >
            {gameState === 'START' ? 'Start Protocol' : 'Re-Evolve'}
          </button>
        </Overlay>
      )}
    </GameArea>
  );
};

export default EvolutionCafeRun;