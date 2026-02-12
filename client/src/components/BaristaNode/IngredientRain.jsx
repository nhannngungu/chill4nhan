import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

const GameArea = styled.div`
  width: 500px;
  height: 400px;
  background: #0f0f1a;
  position: relative;
  overflow: hidden;
  cursor: none;
  border-radius: 8px;
`;

const Shield = styled.div`
  width: 80px;
  height: 10px;
  background: cyan;
  box-shadow: 0 0 10px cyan;
  position: absolute;
  top: ${props => props.y}px;
  left: ${props => props.x}px;
  transform: translate(-50%, -50%);
  border-radius: 5px;
  pointer-events: none;
`;

const Cup = styled.div`
  width: 60px;
  height: 50px;
  background: #6f4e37;
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 0 0 20px 20px;
  border-top: 3px solid #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: bold;
`;

const Drop = styled.div`
  width: 20px;
  height: 20px;
  background: ${props => props.isBad ? '#000' : '#fff'};
  border: ${props => props.isBad ? '1px solid red' : 'none'};
  border-radius: 50%;
  position: absolute;
  top: ${props => props.y}px;
  left: ${props => props.x}px;
  transform: translateX(-50%);
  box-shadow: ${props => props.isBad ? '0 0 5px red' : '0 0 5px white'};
`;

const IngredientRain = () => {
  const [shieldPos, setShieldPos] = useState({ x: 250, y: 300 });
  const [drops, setDrops] = useState([]);
  const [score, setScore] = useState(0);
  const gameRef = useRef(null);
  const requestRef = useRef();

  // Spawn drops
  useEffect(() => {
    const interval = setInterval(() => {
      setDrops(prev => [
        ...prev,
        {
          id: Date.now(),
          x: Math.random() * 460 + 20,
          y: -20,
          speed: Math.random() * 2 + 2,
          isBad: Math.random() > 0.7 // 30% chance of bad drop
        }
      ]);
    }, 800);
    return () => clearInterval(interval);
  }, []);

  const update = () => {
    setDrops(prev => {
      const nextDrops = [];
      prev.forEach(drop => {
        const nextY = drop.y + drop.speed;
        
        // Shield Collision
        const hitShield = 
          nextY >= shieldPos.y - 10 && 
          nextY <= shieldPos.y + 10 && 
          Math.abs(drop.x - shieldPos.x) < 50;

        if (hitShield) {
          // Bounced off shield
          if (drop.isBad) {
            setScore(s => s + 5); // Good job blocking bad
          } else {
            setScore(s => Math.max(0, s - 5)); // Oops blocked good
          }
        } else if (nextY > 380) {
          // Reached Cup area (simplified, cup is center bottom)
          if (Math.abs(drop.x - 250) < 30) {
            if (drop.isBad) setScore(s => Math.max(0, s - 10));
            else setScore(s => s + 10);
          }
        } else {
          nextDrops.push({ ...drop, y: nextY });
        }
      });
      return nextDrops;
    });
    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, [shieldPos]);

  const handleMouseMove = (e) => {
    if (!gameRef.current) return;
    const rect = gameRef.current.getBoundingClientRect();
    setShieldPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <GameArea ref={gameRef} onMouseMove={handleMouseMove}>
      <div style={{ position: 'absolute', top: 10, left: 10, color: 'white' }}>Score: {score}</div>
      <Shield x={shieldPos.x} y={shieldPos.y} />
      <Cup>Cup</Cup>
      {drops.map(d => (
        <Drop key={d.id} x={d.x} y={d.y} isBad={d.isBad} />
      ))}
    </GameArea>
  );
};

export default IngredientRain;
