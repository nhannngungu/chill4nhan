import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaCoffee, FaMugHot } from 'react-icons/fa';

const Board = styled.div`
  display: grid;
  grid-template-columns: repeat(15, 1fr);
  gap: 1px;
  background: #2d3436;
  padding: 5px;
  border-radius: 4px;
  width: 100%;
  max-width: 400px;
  aspect-ratio: 1;
`;

const Cell = styled.div`
  background: #1e272e;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12px;
  
  &:hover {
    background: #2f3640;
  }
`;

const Status = styled.div`
  margin-bottom: 15px;
  color: #fff;
  font-family: monospace;
  text-align: center;
`;

const BaristaTicTacToe = () => {
  const size = 15; // Gomoku standard 15x15
  const [cells, setCells] = useState(Array(size * size).fill(null));
  const [xIsNext, setXIsNext] = useState(true); // X is Coffee, O is Milk
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState([]);

  const handleClick = (i) => {
    if (winner || cells[i]) return;
    
    const newCells = [...cells];
    newCells[i] = xIsNext ? 'X' : 'O';
    setCells(newCells);
    setXIsNext(!xIsNext);
    
    // Check win
    const win = checkWin(newCells, i, size);
    if (win) {
      setWinner(xIsNext ? 'X' : 'O');
      setWinningLine(win);
    }
  };

  const checkWin = (board, index, size) => {
    const player = board[index];
    const x = index % size;
    const y = Math.floor(index / size);
    
    const directions = [
      { dx: 1, dy: 0 },  // Horizontal
      { dx: 0, dy: 1 },  // Vertical
      { dx: 1, dy: 1 },  // Diagonal \
      { dx: 1, dy: -1 }  // Diagonal /
    ];

    for (let { dx, dy } of directions) {
      let count = 1;
      let line = [index];
      
      // Check forward
      let i = 1;
      while (true) {
        const nx = x + dx * i;
        const ny = y + dy * i;
        if (nx < 0 || nx >= size || ny < 0 || ny >= size) break;
        const nIdx = ny * size + nx;
        if (board[nIdx] !== player) break;
        count++;
        line.push(nIdx);
        i++;
      }
      
      // Check backward
      i = 1;
      while (true) {
        const nx = x - dx * i;
        const ny = y - dy * i;
        if (nx < 0 || nx >= size || ny < 0 || ny >= size) break;
        const nIdx = ny * size + nx;
        if (board[nIdx] !== player) break;
        count++;
        line.push(nIdx);
        i++;
      }
      
      if (count >= 5) return line;
    }
    return null;
  };

  const reset = () => {
    setCells(Array(size * size).fill(null));
    setWinner(null);
    setWinningLine([]);
    setXIsNext(true);
  };

  return (
    <div style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Status>
        {winner ? (
          <span style={{color: '#00ff88', fontSize: 18}}>
            {winner === 'X' ? 'COFFEE' : 'MILK'} WINS!
          </span>
        ) : (
          <span>Next: {xIsNext ? 'Coffee (X)' : 'Milk (O)'}</span>
        )}
        <button onClick={reset} style={{marginLeft: 15, padding: '2px 8px'}}>Reset</button>
      </Status>
      
      <Board>
        {cells.map((cell, i) => (
          <Cell 
            key={i} 
            onClick={() => handleClick(i)}
            style={winningLine.includes(i) ? {background: '#006266'} : {}}
          >
            {cell === 'X' && <motion.div initial={{scale:0}} animate={{scale:1}}><FaCoffee color="#e17055" /></motion.div>}
            {cell === 'O' && <motion.div initial={{scale:0}} animate={{scale:1}}><FaMugHot color="#dfe6e9" /></motion.div>}
          </Cell>
        ))}
      </Board>
    </div>
  );
};

export default BaristaTicTacToe;