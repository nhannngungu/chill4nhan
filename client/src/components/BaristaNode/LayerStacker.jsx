import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const GameArea = styled.div`
  width: 400px;
  height: 600px;
  background: #000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  position: relative;
  border: 2px solid #333;
  overflow: hidden;
`;

const Block = styled(motion.div)`
  width: ${props => props.width}px;
  height: 20px;
  background: ${props => props.color};
  position: absolute;
  bottom: ${props => props.bottom}px;
  left: ${props => props.left}px;
  box-shadow: 0 0 10px ${props => props.color};
`;

const Message = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #fff;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 0 0 10px #fff;
  z-index: 100;
  pointer-events: none;
`;

const LayerStacker = () => {
  const [playing, setPlaying] = useState(false);
  const [stack, setStack] = useState([]);
  const [currentBlock, setCurrentBlock] = useState({ 
    width: 200, 
    left: 0, 
    direction: 1, 
    speed: 5 
  });
  const [gameOver, setGameOver] = useState(false);
  
  const containerWidth = 400;
  const blockHeight = 20;
  const maxStack = 20;
  const requestRef = useRef();
  
  // Colors for layers
  const colors = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff', '#5f27cd', '#c8d6e5', '#1dd1a1'];

  const startGame = () => {
    setStack([]);
    setCurrentBlock({ width: 200, left: 0, direction: 1, speed: 5 });
    setGameOver(false);
    setPlaying(true);
  };

  const loop = () => {
    if (!playing || gameOver) return;
    
    setCurrentBlock(prev => {
      let nextLeft = prev.left + prev.speed * prev.direction;
      let nextDir = prev.direction;
      
      if (nextLeft + prev.width > containerWidth || nextLeft < 0) {
        nextDir *= -1;
      }
      
      return { ...prev, left: nextLeft, direction: nextDir };
    });
    
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    if (playing) {
      requestRef.current = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [playing, gameOver]);

  const handlePlace = () => {
    if (gameOver) {
      startGame();
      return;
    }
    
    if (!playing) {
      startGame();
      return;
    }

    const lastBlock = stack[stack.length - 1];
    const current = currentBlock;
    
    // Check overlap
    let newWidth = current.width;
    let newLeft = current.left;
    
    if (lastBlock) {
      const overlapLeft = Math.max(lastBlock.left, current.left);
      const overlapRight = Math.min(lastBlock.left + lastBlock.width, current.left + current.width);
      const overlap = overlapRight - overlapLeft;
      
      if (overlap <= 0) {
        setGameOver(true);
        setPlaying(false);
        return;
      }
      
      newWidth = overlap;
      newLeft = overlapLeft;
    }
    
    // Add to stack
    const newStack = [...stack, { 
      width: newWidth, 
      left: newLeft, 
      bottom: stack.length * blockHeight,
      color: colors[stack.length % colors.length]
    }];
    
    setStack(newStack);
    
    // Reset current block for next level
    if (newStack.length >= maxStack) {
      setGameOver(true); // Win condition or continue
      setPlaying(false);
    } else {
      setCurrentBlock({
        width: newWidth,
        left: 0, // Reset to start
        direction: 1,
        speed: 5 + newStack.length * 0.5 // Increase speed
      });
    }
  };

  return (
    <GameArea onClick={handlePlace}>
      <div style={{position: 'absolute', top: 10, color: '#666', fontSize: 12}}>
        Tap to stack layers perfectly
      </div>
      
      {stack.map((block, i) => (
        <Block
          key={i}
          width={block.width}
          left={block.left}
          bottom={block.bottom}
          color={block.color}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        />
      ))}
      
      {playing && !gameOver && (
        <Block
          width={currentBlock.width}
          left={currentBlock.left}
          bottom={stack.length * blockHeight}
          color={colors[stack.length % colors.length]}
          style={{ zIndex: 10 }}
        />
      )}
      
      {gameOver && (
        <Message>
          {stack.length >= maxStack ? 'MASTERPIECE!' : 'GAME OVER'}
          <div style={{fontSize: 14, marginTop: 10, textAlign: 'center'}}>Tap to Restart</div>
        </Message>
      )}
      
      {!playing && !gameOver && (
        <Message>TAP TO START</Message>
      )}
    </GameArea>
  );
};

export default LayerStacker;