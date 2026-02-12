import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  width: 400px;
  height: 600px;
  background: #1a1a2e;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  position: absolute;
  top: 10px;
  left: 10px;
  color: #fff;
  z-index: 10;
`;

const Catcher = styled.div`
  width: 80px;
  height: 40px;
  background: linear-gradient(180deg, #ff6b6b 0%, #c44d56 100%);
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 0 0 20px 20px;
  border-top: 4px solid #fff;
  z-index: 5;
`;

const Item = styled(motion.div)`
  width: 30px;
  height: 30px;
  position: absolute;
  top: -40px;
  left: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
`;

const IngredientCatch = () => {
  const [score, setScore] = useState(0);
  const [items, setItems] = useState([]);
  const [catcherX, setCatcherX] = useState(200);
  const containerRef = useRef(null);
  const animationRef = useRef(null);
  const lastSpawnTime = useRef(0);
  const keys = useRef({ left: false, right: false });

  useEffect(() => {
    const handleDown = (e) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) keys.current.left = true;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) keys.current.right = true;
    };
    const handleUp = (e) => {
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) keys.current.left = false;
      if (['ArrowRight', 'd', 'D'].includes(e.key)) keys.current.right = false;
    };
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, []);
  
  // Game loop
  const update = (time) => {
    if (!lastSpawnTime.current) lastSpawnTime.current = time;

    // Keyboard movement
    if (keys.current.left) setCatcherX(x => Math.max(40, x - 8));
    if (keys.current.right) setCatcherX(x => Math.min(360, x + 8));
    
    // Spawn items every 1s
    if (time - lastSpawnTime.current > 1000) {
      spawnItem();
      lastSpawnTime.current = time;
    }
    
    // Move items
    setItems(prev => {
      const newItems = prev.map(item => ({
        ...item,
        y: item.y + item.speed
      })).filter(item => {
        // Collision detection
        if (item.y > 540 && item.y < 580) { // Catcher is at bottom
           if (Math.abs(item.x - catcherX) < 50) {
             // Caught!
             if (item.type === 'good') {
               setScore(s => s + 10);
             } else {
               setScore(s => Math.max(0, s - 20));
             }
             return false; // Remove item
           }
        }
        return item.y < 650; // Remove if out of screen
      });
      return newItems;
    });

    animationRef.current = requestAnimationFrame(update);
  };

  const spawnItem = () => {
    const types = [
      { type: 'good', icon: '☕', color: '#6f4e37' },
      { type: 'good', icon: '🥛', color: '#f0f0f0' },
      { type: 'good', icon: '🍬', color: '#ff9ff3' },
      { type: 'bad', icon: '🦠', color: '#55efc4' },
      { type: 'bad', icon: '🕷️', color: '#fab1a0' },
    ];
    const randomType = types[Math.floor(Math.random() * types.length)];
    
    setItems(prev => [...prev, {
      id: Math.random(),
      x: Math.random() * 340 + 30, // Random x within bounds
      y: -40,
      speed: 3 + Math.random() * 2,
      ...randomType
    }]);
  };

  useEffect(() => {
    animationRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationRef.current);
  }, [catcherX]); // Re-bind loop if needed or use ref for catcherX to avoid re-bind

  // Mouse move handler
  const handleMouseMove = (e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      setCatcherX(Math.max(40, Math.min(360, x)));
    }
  };

  return (
    <Container ref={containerRef} onMouseMove={handleMouseMove}>
      <Header>
        <h3>Score: {score}</h3>
        <small>Catch Ingredients, Avoid Bugs!</small>
      </Header>
      
      <Catcher style={{ left: catcherX }} />
      
      <AnimatePresence>
        {items.map(item => (
          <Item
            key={item.id}
            initial={{ y: item.y, x: item.x }}
            animate={{ y: item.y, x: item.x }}
            transition={{ duration: 0 }} // Managed by RAF loop manually for performance or use Framer Motion layout animations?
            // Actually, blending React state updates with RAF for position is tricky.
            // Let's use simple style positioning for performance here since we update state every frame
            style={{ 
              top: item.y, 
              left: item.x,
              backgroundColor: item.color,
              boxShadow: `0 0 10px ${item.color}`
            }}
          >
            {item.icon}
          </Item>
        ))}
      </AnimatePresence>
    </Container>
  );
};

export default IngredientCatch;