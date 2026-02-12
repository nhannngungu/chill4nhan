import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  width: 300px;
  background: #f8f9fa;
  padding: 10px;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
`;

const Board = styled.div`
  display: grid;
  grid-template-rows: repeat(20, 1fr);
  grid-template-columns: repeat(10, 1fr);
  width: 250px;
  height: 500px;
  background: #dfe6e9;
  border: 2px solid #b2bec3;
  margin: 0 auto;
`;

const Cell = styled.div`
  width: 100%;
  height: 100%;
  background: ${props => props.color || 'transparent'};
  border: ${props => props.color ? '1px solid rgba(0,0,0,0.1)' : 'none'};
`;

const TetrisOS = () => {
  const [grid, setGrid] = useState(Array(20).fill(Array(10).fill(null)));
  const [currentPiece, setCurrentPiece] = useState(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const colors = ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe'];
  const shapes = [
    [[1,1,1,1]], // I
    [[1,1],[1,1]], // O
    [[0,1,0],[1,1,1]], // T
    [[1,0,0],[1,1,1]], // L
    [[0,0,1],[1,1,1]]  // J
  ];

  const gameLoop = useRef(null);

  const spawnPiece = () => {
    const typeIdx = Math.floor(Math.random() * shapes.length);
    const shape = shapes[typeIdx];
    return {
      shape,
      color: colors[typeIdx],
      x: 3,
      y: 0
    };
  };

  useEffect(() => {
    if (!currentPiece) {
      setCurrentPiece(spawnPiece());
    }
  }, [currentPiece]);

  useEffect(() => {
    if (gameOver) return;
    
    const moveDown = () => {
      if (!currentPiece) return;
      
      if (!checkCollision(currentPiece.x, currentPiece.y + 1, currentPiece.shape)) {
        setCurrentPiece(p => ({ ...p, y: p.y + 1 }));
      } else {
        // Lock piece
        lockPiece();
      }
    };
    
    gameLoop.current = setInterval(moveDown, 500);
    return () => clearInterval(gameLoop.current);
  }, [currentPiece, grid, gameOver]);

  const checkCollision = (x, y, shape) => {
    for(let r=0; r<shape.length; r++) {
      for(let c=0; c<shape[r].length; c++) {
        if (shape[r][c]) {
          const newX = x + c;
          const newY = y + r;
          if (newX < 0 || newX >= 10 || newY >= 20 || (newY >= 0 && grid[newY][newX])) {
            return true;
          }
        }
      }
    }
    return false;
  };

  const lockPiece = () => {
    const newGrid = grid.map(row => [...row]);
    currentPiece.shape.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell) {
          const y = currentPiece.y + r;
          const x = currentPiece.x + c;
          if (y >= 0) newGrid[y][x] = currentPiece.color;
        }
      });
    });
    
    // Check lines
    let linesCleared = 0;
    for(let y=19; y>=0; y--) {
      if (newGrid[y].every(cell => cell !== null)) {
        newGrid.splice(y, 1);
        newGrid.unshift(Array(10).fill(null));
        linesCleared++;
        y++; // Recheck same row index
      }
    }
    
    setScore(s => s + linesCleared * 100);
    setGrid(newGrid);
    
    const next = spawnPiece();
    if (checkCollision(next.x, next.y, next.shape)) {
      setGameOver(true);
    } else {
      setCurrentPiece(next);
    }
  };

  const rotate = () => {
    if (!currentPiece) return;
    const newShape = currentPiece.shape[0].map((_, i) => currentPiece.shape.map(row => row[i]).reverse());
    if (!checkCollision(currentPiece.x, currentPiece.y, newShape)) {
      setCurrentPiece(p => ({ ...p, shape: newShape }));
    }
  };

  const handleKeyDown = (e) => {
    if (gameOver || !currentPiece) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      if (!checkCollision(currentPiece.x - 1, currentPiece.y, currentPiece.shape)) {
        setCurrentPiece(p => ({ ...p, x: p.x - 1 }));
      }
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      if (!checkCollision(currentPiece.x + 1, currentPiece.y, currentPiece.shape)) {
        setCurrentPiece(p => ({ ...p, x: p.x + 1 }));
      }
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      rotate();
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      if (!checkCollision(currentPiece.x, currentPiece.y + 1, currentPiece.shape)) {
        setCurrentPiece(p => ({ ...p, y: p.y + 1 }));
      }
    }
  };

  // Render logic
  const displayGrid = grid.map(row => [...row]);
  if (currentPiece && !gameOver) {
    currentPiece.shape.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell) {
          const y = currentPiece.y + r;
          const x = currentPiece.x + c;
          if (y >= 0 && y < 20 && x >= 0 && x < 10) {
            displayGrid[y][x] = currentPiece.color;
          }
        }
      });
    });
  }

  return (
    <Container tabIndex="0" onKeyDown={handleKeyDown} autoFocus>
      <div style={{textAlign: 'center', marginBottom: 10, color: '#2d3436'}}>
        <h3>TETRIS OS</h3>
        <p>Score: {score}</p>
        {gameOver && <span style={{color:'red'}}>GAME OVER</span>}
      </div>
      <Board>
        {displayGrid.flat().map((cell, i) => (
          <Cell key={i} color={cell} />
        ))}
      </Board>
    </Container>
  );
};

export default TetrisOS;