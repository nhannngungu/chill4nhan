import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const GameArea = styled.div`
  width: 400px;
  height: 400px;
  background: #000;
  position: relative;
  overflow: hidden;
  border: 1px solid #444;
`;

const Platform = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  width: ${props => props.width}px;
  height: 100px;
  background: #fff;
  z-index: 2;
`;

const TargetPlatform = styled.div`
  position: absolute;
  bottom: 0;
  left: ${props => props.left}px;
  width: ${props => props.width}px;
  height: 100px;
  background: #00ff88;
  z-index: 2;
`;

const Bridge = styled(motion.div)`
  position: absolute;
  bottom: 100px;
  left: ${props => props.left}px;
  width: 4px;
  height: ${props => props.length}px;
  background: #f1c40f;
  transform-origin: bottom center;
  z-index: 3;
`;

const Character = styled(motion.div)`
  width: 20px;
  height: 20px;
  background: #e74c3c;
  position: absolute;
  bottom: 100px;
  left: ${props => props.left}px;
  z-index: 4;
`;

const Message = styled.div`
  position: absolute;
  top: 50px;
  width: 100%;
  text-align: center;
  color: #fff;
  font-size: 20px;
`;

const TheFinalBridge = () => {
  const [gameState, setGameState] = useState('idle'); // idle, growing, rotating, moving, result
  const [bridgeLength, setBridgeLength] = useState(0);
  const [charPos, setCharPos] = useState(40); // Initial pos
  const [score, setScore] = useState(0);
  
  const [platforms, setPlatforms] = useState({
    current: { width: 50, left: 0 },
    target: { width: 60, left: 200 } // random
  });
  
  const requestRef = useRef();

  const handleMouseDown = () => {
    if (gameState === 'idle') {
      setGameState('growing');
    }
  };

  const handleMouseUp = () => {
    if (gameState === 'growing') {
      setGameState('rotating');
    }
  };

  useEffect(() => {
    const handleDown = (e) => {
      if ((['Space', 'ArrowUp', 'w', 'W'].includes(e.key) || e.code === 'Space') && gameState === 'idle') {
          setGameState('growing');
      }
    };
    const handleUp = (e) => {
      if ((['Space', 'ArrowUp', 'w', 'W'].includes(e.key) || e.code === 'Space') && gameState === 'growing') {
          setGameState('rotating');
      }
    };
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
        window.removeEventListener('keydown', handleDown);
        window.removeEventListener('keyup', handleUp);
    };
  }, [gameState]);

  useEffect(() => {
    let startTime;
    const grow = (time) => {
      if (gameState !== 'growing') return;
      setBridgeLength(l => l + 3);
      requestRef.current = requestAnimationFrame(grow);
    };

    if (gameState === 'growing') {
      requestRef.current = requestAnimationFrame(grow);
    } else if (gameState === 'rotating') {
      // Rotate animation handled by Framer Motion, wait then move
      setTimeout(() => setGameState('moving'), 500);
    } else if (gameState === 'moving') {
      // Calculate result
      const bridgeEnd = platforms.current.width + bridgeLength;
      const targetStart = platforms.target.left;
      const targetEnd = platforms.target.left + platforms.target.width;
      
      const success = bridgeEnd >= targetStart && bridgeEnd <= targetEnd;
      
      if (success) {
        // Move char to end of bridge
        setTimeout(() => {
          setScore(s => s + 1);
          setGameState('result');
          setTimeout(resetLevel, 1000);
        }, 1000);
      } else {
        // Fall
        setTimeout(() => {
          setGameState('gameover');
        }, 1000);
      }
    }
    
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  const resetLevel = () => {
    setBridgeLength(0);
    setGameState('idle');
    // Simplified: Just reset positions or scroll
    setPlatforms({
      current: { width: 50, left: 0 },
      target: { width: Math.random() * 50 + 30, left: Math.random() * 150 + 100 }
    });
  };

  return (
    <GameArea 
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchEnd={handleMouseUp}
    >
      <Message>
        {gameState === 'idle' && 'Hold to Grow Bridge'}
        {gameState === 'gameover' && 'GAME OVER'}
        {gameState === 'result' && 'SUCCESS!'}
        <div style={{fontSize: 14}}>Score: {score}</div>
      </Message>
      
      <Platform width={platforms.current.width} />
      <TargetPlatform width={platforms.target.width} left={platforms.target.left} />
      
      <Bridge 
        left={platforms.current.width - 2}
        length={bridgeLength}
        animate={{ rotate: gameState === 'growing' ? 0 : 90 }}
        transition={{ duration: 0.5 }}
      />
      
      <Character 
        initial={{ x: 0 }}
        animate={{ 
          x: gameState === 'moving' ? (
             // If success, move to target platform center? Or just across bridge
             platforms.current.width + bridgeLength
          ) : 0,
          y: gameState === 'gameover' ? 200 : 0
        }}
        transition={{ duration: 1 }}
        left={platforms.current.width - 30}
      />
    </GameArea>
  );
};

export default TheFinalBridge;