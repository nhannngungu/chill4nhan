import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaBomb, FaFlag } from 'react-icons/fa';

const Container = styled.div`
  background: #000;
  padding: 20px;
  font-family: 'Courier New', monospace;
  border: 2px solid #0f0;
  width: fit-content;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  color: #0f0;
  margin-bottom: 10px;
  font-size: 20px;
`;

const Board = styled.div`
  display: grid;
  grid-template-columns: repeat(10, 30px);
  gap: 2px;
  background: #003300;
  border: 2px solid #0f0;
`;

const Cell = styled.div`
  width: 30px;
  height: 30px;
  background: ${props => props.revealed ? (props.mine ? '#f00' : '#001100') : '#002200'};
  color: ${props => props.mine ? '#fff' : getNumberColor(props.value)};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-weight: bold;
  border: 1px solid #004400;

  &:hover {
    background: ${props => !props.revealed && '#003300'};
  }
`;

const getNumberColor = (n) => {
  const colors = ['transparent', '#0f0', '#ff0', '#f0f', '#0ff', '#fff', '#fff', '#fff'];
  return colors[n] || '#fff';
};

const MinesweeperDecoder = () => {
  const rows = 10;
  const cols = 10;
  const mines = 15;
  
  const [grid, setGrid] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [win, setWin] = useState(false);
  const [flags, setFlags] = useState(0);

  useEffect(() => {
    initGame();
  }, []);

  const initGame = () => {
    // Create empty grid
    let newGrid = [];
    for(let r=0; r<rows; r++) {
      let row = [];
      for(let c=0; c<cols; c++) {
        row.push({ 
          r, c, 
          mine: false, 
          revealed: false, 
          flagged: false, 
          value: 0 
        });
      }
      newGrid.push(row);
    }

    // Place mines
    let planted = 0;
    while(planted < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if (!newGrid[r][c].mine) {
        newGrid[r][c].mine = true;
        planted++;
      }
    }

    // Calculate numbers
    for(let r=0; r<rows; r++) {
      for(let c=0; c<cols; c++) {
        if (!newGrid[r][c].mine) {
          let count = 0;
          for(let i=-1; i<=1; i++) {
            for(let j=-1; j<=1; j++) {
              if (r+i >=0 && r+i < rows && c+j >=0 && c+j < cols) {
                if (newGrid[r+i][c+j].mine) count++;
              }
            }
          }
          newGrid[r][c].value = count;
        }
      }
    }

    setGrid(newGrid);
    setGameOver(false);
    setWin(false);
    setFlags(mines);
  };

  const reveal = (r, c) => {
    if (gameOver || grid[r][c].revealed || grid[r][c].flagged) return;

    let newGrid = [...grid];
    
    if (newGrid[r][c].mine) {
      // Game Over
      newGrid.forEach(row => row.forEach(cell => {
        if (cell.mine) cell.revealed = true;
      }));
      setGameOver(true);
    } else {
      // Flood fill if 0
      const stack = [[r,c]];
      while(stack.length > 0) {
        const [curR, curC] = stack.pop();
        if (newGrid[curR][curC].revealed) continue;
        
        newGrid[curR][curC].revealed = true;
        
        if (newGrid[curR][curC].value === 0) {
          for(let i=-1; i<=1; i++) {
            for(let j=-1; j<=1; j++) {
              const nR = curR+i, nC = curC+j;
              if (nR >=0 && nR < rows && nC >=0 && nC < cols) {
                if (!newGrid[nR][nC].revealed && !newGrid[nR][nC].flagged) {
                  stack.push([nR, nC]);
                }
              }
            }
          }
        }
      }
    }
    setGrid(newGrid);
    checkWin(newGrid);
  };

  const toggleFlag = (e, r, c) => {
    e.preventDefault();
    if (gameOver || grid[r][c].revealed) return;
    
    let newGrid = [...grid];
    if (newGrid[r][c].flagged) {
      newGrid[r][c].flagged = false;
      setFlags(f => f + 1);
    } else {
      if (flags > 0) {
        newGrid[r][c].flagged = true;
        setFlags(f => f - 1);
      }
    }
    setGrid(newGrid);
  };

  const checkWin = (currentGrid) => {
    let revealedCount = 0;
    currentGrid.forEach(row => row.forEach(cell => {
      if (cell.revealed) revealedCount++;
    }));
    if (revealedCount === (rows * cols - mines)) {
      setWin(true);
      setGameOver(true);
    }
  };

  return (
    <Container>
      <Header>
        <span>FLAGS: {flags}</span>
        <span onClick={initGame} style={{cursor:'pointer'}}>{gameOver ? (win ? '😎' : '💀') : '🙂'}</span>
      </Header>
      <Board>
        {grid.map((row, r) => (
          row.map((cell, c) => (
            <Cell
              key={`${r}-${c}`}
              revealed={cell.revealed}
              mine={cell.mine}
              value={cell.value}
              onClick={() => reveal(r, c)}
              onContextMenu={(e) => toggleFlag(e, r, c)}
            >
              {cell.revealed ? (cell.mine ? <FaBomb /> : (cell.value > 0 ? cell.value : '')) : (cell.flagged ? <FaFlag color="red"/> : '')}
            </Cell>
          ))
        ))}
      </Board>
    </Container>
  );
};

export default MinesweeperDecoder;