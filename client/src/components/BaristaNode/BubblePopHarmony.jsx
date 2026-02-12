import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const GameContainer = styled.div`
  width: 500px;
  height: 400px;
  background: linear-gradient(to bottom, #87ceeb, #e0f7fa);
  position: relative;
  overflow: hidden;
  border-radius: 8px;
`;

const Bubble = styled(motion.div)`
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.2));
  border: 1px solid rgba(255, 255, 255, 0.5);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: rgba(0,0,0,0.5);
  box-shadow: inset 0 0 10px rgba(255, 255, 255, 0.5);
`;

const BubblePopHarmony = () => {
  const [bubbles, setBubbles] = useState([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (bubbles.length < 15) {
        const id = Date.now();
        const size = Math.random() * 40 + 30;
        const x = Math.random() * 450;
        setBubbles(prev => [...prev, { id, x, size, speed: Math.random() * 2 + 1 }]);
      }
    }, 800);
    return () => clearInterval(interval);
  }, [bubbles.length]);

  const popBubble = (id) => {
    setBubbles(prev => prev.filter(b => b.id !== id));
    setScore(prev => prev + 1);
    // Simulate sound here if AudioContext was passed
  };

  return (
    <GameContainer>
      <div style={{ position: 'absolute', top: 10, left: 10, fontSize: 20, color: '#333' }}>
        Harmony: {score}
      </div>
      
      <AnimatePresence>
        {bubbles.map(bubble => (
          <Bubble
            key={bubble.id}
            initial={{ y: 420, x: bubble.x, scale: 0 }}
            animate={{ y: -100, x: bubble.x, scale: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 10 / bubble.speed, ease: "linear" }}
            style={{ width: bubble.size, height: bubble.size }}
            onClick={() => popBubble(bubble.id)}
            onAnimationComplete={() => setBubbles(prev => prev.filter(b => b.id !== bubble.id))}
          >
            ♪
          </Bubble>
        ))}
      </AnimatePresence>
    </GameContainer>
  );
};

export default BubblePopHarmony;
