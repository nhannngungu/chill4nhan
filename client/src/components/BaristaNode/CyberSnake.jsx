import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FaCoffee } from 'react-icons/fa';

const GameContainer = styled.div`
  width: 400px;
  height: 400px;
  background: #0f0f1a;
  border: 2px solid #00ff88;
  position: relative;
  outline: none;
`;

const Cell = styled.div`
  width: 20px;
  height: 20px;
  position: absolute;
  top: ${props => props.y * 20}px;
  left: ${props => props.x * 20}px;
  background: ${props => props.isHead ? '#00ff88' : '#00b894'};
  box-shadow: 0 0 10px ${props => props.isHead ? '#00ff88' : 'transparent'};
  border-radius: 2px;
  z-index: 1;
`;

const Food = styled.div`
  width: 20px;
  height: 20px;
  position: absolute;
  top: ${props => props.y * 20}px;
  left: ${props => props.x * 20}px;
  color: #ff6b6b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  z-index: 2;
  animation: pulse 1s infinite;

  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.2); }
    100% { transform: scale(1); }
  }
`;

const Overlay = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  z-index: 10;
`;

const CyberSnake = () => {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [direction, setDirection] = useState({ x: 0, y: 0 }); // Start idle
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  const gridSize = 20; // 400px / 20px = 20x20 grid
  const gameLoop = useRef(null);

  const spawnFood = () => {
    return {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize)
    };
  };

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(spawnFood());
    setDirection({ x: 1, y: 0 });
    setGameOver(false);
    setScore(0);
  };

  useEffect(() => {
    if (gameOver) return;

    const move = () => {
      setSnake(prev => {
        const head = { ...prev[0] };
        head.x += direction.x;
        head.y += direction.y;

        // Wall Collision
        if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
          setGameOver(true);
          return prev;
        }

        // Self Collision
        if (prev.some(seg => seg.x === head.x && seg.y === head.y)) {
          setGameOver(true);
          return prev;
        }

        const newSnake = [head, ...prev];

        // Eat Food
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 10);
          setFood(spawnFood());
          // Don't pop tail
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    if (direction.x !== 0 || direction.y !== 0) {
      gameLoop.current = setInterval(move, 100);
    }

    return () => clearInterval(gameLoop.current);
  }, [direction, food, gameOver]);

  useEffect(() => {
    if (score > highScore) setHighScore(score);
  }, [score]);

  const handleKeyDown = (e) => {
    if (gameOver) return;
    switch(e.key) {
      case 'ArrowUp': case 'w': case 'W': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
      case 'ArrowDown': case 's': case 'S': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
      case 'ArrowLeft': case 'a': case 'A': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
      case 'ArrowRight': case 'd': case 'D': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
    }
  };

  return (
    <GameContainer tabIndex="0" onKeyDown={handleKeyDown} autoFocus>
      <div style={{position: 'absolute', top: -30, color: '#fff', width: '100%', display: 'flex', justifyContent: 'space-between'}}>
        <span>SCORE: {score}</span>
        <span>HI: {highScore}</span>
      </div>

      {snake.map((seg, i) => (
        <Cell key={i} x={seg.x} y={seg.y} isHead={i === 0} />
      ))}
      
      <Food x={food.x} y={food.y}>
        <FaCoffee />
      </Food>

      {gameOver && (
        <Overlay>
          <h2>SYSTEM CRASHED</h2>
          <p>Score: {score}</p>
          <button onClick={resetGame} style={{padding: '10px 20px', background: '#00ff88', border: 'none', cursor: 'pointer', fontWeight: 'bold'}}>
            REBOOT SYSTEM
          </button>
        </Overlay>
      )}
      
      {!direction.x && !direction.y && !gameOver && (
        <Overlay style={{background: 'rgba(0,0,0,0.5)'}}>
          <p>Press Arrows to Start</p>
        </Overlay>
      )}
    </GameContainer>
  );
};

export default CyberSnake;