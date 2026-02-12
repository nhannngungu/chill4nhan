import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  width: 500px;
  height: 600px;
  background: #1a1a2e;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  user-select: none;
  font-family: 'Courier New', monospace;
`;

const BoardBackground = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: 
    radial-gradient(circle at 50% 50%, #1e1e3f 0%, #12121e 100%),
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 100% 100%, 40px 40px, 40px 40px;
  z-index: 0;
`;

const HUD = styled.div`
  position: absolute;
  top: 15px;
  left: 15px;
  color: #4ecdc4;
  z-index: 100;
  pointer-events: none;
`;

const LevelInfo = styled.div`
  font-size: 18px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(78, 205, 196, 0.5);
`;

const Status = styled.div`
  font-size: 12px;
  color: ${props => props.$active ? '#4ecdc4' : '#ff6b6b'};
  margin-top: 5px;
  text-transform: uppercase;
  background: rgba(0,0,0,0.5);
  padding: 4px 8px;
  border-radius: 4px;
`;

const GameContainer = styled.div`
  position: absolute;
  top: 80px;
  left: 0;
  right: 0;
  bottom: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 5;
`;

const FaucetArea = styled.div`
  height: 40px;
  width: ${props => props.$cols * 65 - 5}px;
  position: relative;
  margin-bottom: 5px;
`;

const CupArea = styled.div`
  height: 60px;
  width: ${props => props.$cols * 65 - 5}px;
  position: relative;
  margin-top: 10px;
`;

const GameBoard = styled.div`
  display: grid;
  grid-template-columns: repeat(${props => props.$cols}, 60px);
  grid-template-rows: repeat(${props => props.$rows}, 60px);
  gap: 5px;
`;

const PipeCell = styled.div`
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(78, 205, 196, 0.1);
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  &:hover {
    background: rgba(78, 205, 196, 0.1);
    border-color: rgba(78, 205, 196, 0.4);
  }
`;

const LeverWrapper = styled.div`
  position: absolute;
  bottom: 30px;
  right: 30px;
  width: 80px;
  height: 120px;
  background: #2d3436;
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4px 10px rgba(0,0,0,0.5), inset 0 2px 5px rgba(255,255,255,0.1);
  z-index: 10;
`;

const LeverSlot = styled.div`
  width: 12px;
  height: 80px;
  background: #1a1a1a;
  border-radius: 6px;
  position: relative;
`;

const LeverHandle = styled(motion.div)`
  width: 24px;
  height: 24px;
  background: radial-gradient(circle at 30% 30%, #ff6b6b, #c0392b);
  border-radius: 50%;
  position: absolute;
  left: -6px;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0,0,0,0.3);
`;

const Overlay = styled.div`
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  z-index: 200;
  text-align: center;
  padding: 20px;
`;

const Button = styled.button`
  background: #4ecdc4;
  border: none;
  padding: 12px 30px;
  color: #1a1a2e;
  font-weight: bold;
  border-radius: 6px;
  margin-top: 20px;
  cursor: pointer;
  font-family: 'Courier New', monospace;
  transition: all 0.2s;
  &:hover { 
    background: #45b7af; 
    transform: scale(1.05);
  }
`;

// Pipe Types & Connection Logic
// Openings: [Top, Right, Bottom, Left]
const PIPE_TYPES = {
  STRAIGHT: {
    name: 'STRAIGHT',
    openings: [true, false, true, false], // Vertical by default
    draw: (ctx, size, color) => {
      ctx.beginPath();
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.moveTo(size/2, 0); ctx.lineTo(size/2, size);
      ctx.stroke();
      // Shine
      ctx.beginPath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.moveTo(size/2 - 3, 0); ctx.lineTo(size/2 - 3, size);
      ctx.stroke();
    }
  },
  L_SHAPE: {
    name: 'L_SHAPE',
    openings: [true, true, false, false], // Top-Right by default
    draw: (ctx, size, color) => {
      ctx.beginPath();
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.moveTo(size/2, 0); 
      ctx.lineTo(size/2, size/2);
      ctx.lineTo(size, size/2);
      ctx.stroke();
      // Shine
      ctx.beginPath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.moveTo(size/2 - 3, 0); ctx.lineTo(size/2 - 3, size/2 - 3);
      ctx.lineTo(size, size/2 - 3);
      ctx.stroke();
    }
  },
  T_SHAPE: {
    name: 'T_SHAPE',
    openings: [true, true, false, true], // Top-Right-Left by default
    draw: (ctx, size, color) => {
      ctx.beginPath();
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.moveTo(0, size/2); ctx.lineTo(size, size/2);
      ctx.moveTo(size/2, 0); ctx.lineTo(size/2, size/2);
      ctx.stroke();
      // Shine
      ctx.beginPath();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.moveTo(0, size/2 - 3); ctx.lineTo(size, size/2 - 3);
      ctx.moveTo(size/2 - 3, 0); ctx.lineTo(size/2 - 3, size/2 - 3);
      ctx.stroke();
    }
  },
  EMPTY: {
    name: 'EMPTY',
    openings: [false, false, false, false],
    draw: () => {}
  }
};

const HydraulicFlow = () => {
  const [level, setLevel] = useState(1);
  const [gameState, setGameState] = useState('START'); // START, PLAYING, FLOWING, WON, LOST
  const [grid, setGrid] = useState([]);
  const [isLeverDown, setIsLeverDown] = useState(false);
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const requestRef = useRef();

  const levels = [
    { id: 1, cols: 3, rows: 3, start: { x: 1, y: 0 }, end: { x: 1, y: 2 } },
    { id: 2, cols: 4, rows: 4, start: { x: 1, y: 0 }, end: { x: 2, y: 3 } },
    { id: 3, cols: 5, rows: 5, start: { x: 2, y: 0 }, end: { x: 2, y: 4 } },
    { id: 4, cols: 5, rows: 6, start: { x: 2, y: 0 }, end: { x: 2, y: 5 } },
    { id: 5, cols: 6, rows: 6, start: { x: 0, y: 0 }, end: { x: 5, y: 5 } },
    { id: 6, cols: 6, rows: 7, start: { x: 3, y: 0 }, end: { x: 3, y: 6 } },
    { id: 7, cols: 6, rows: 8, start: { x: 3, y: 0 }, end: { x: 3, y: 7 } },
    { id: 8, cols: 7, rows: 8, start: { x: 0, y: 0 }, end: { x: 6, y: 7 } },
    { id: 9, cols: 7, rows: 8, start: { x: 4, y: 0 }, end: { x: 4, y: 7 } },
    { id: 10, cols: 7, rows: 8, start: { x: 3, y: 0 }, end: { x: 3, y: 7 } },
  ];

  const currentLevel = levels[level - 1];

  useEffect(() => {
    initGrid();
    // Clear particles on level change
    particles.current = [];
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, 500, 600);
    }
  }, [level]);

  const initGrid = () => {
    const { cols, rows, start, end } = currentLevel;
    
    // Function to generate a guaranteed solvable path
    const generateSolvableGrid = () => {
      const newGrid = Array(rows).fill(null).map(() => 
        Array(cols).fill(null).map(() => ({ type: 'EMPTY', rotation: 0, openings: [false, false, false, false] }))
      );

      // 1. Generate a random path from start to end
      let path = [];
      let current = { ...start };
      let visited = new Set();
      visited.add(`${current.x},${current.y}`);
      path.push(current);

      let attempts = 0;
      while ((current.x !== end.x || current.y !== end.y) && attempts < 100) {
        const neighbors = [];
        const dirs = [
          { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }
        ];

        for (const d of dirs) {
          const nx = current.x + d.x;
          const ny = current.y + d.y;
          if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && !visited.has(`${nx},${ny}`)) {
            neighbors.push({ x: nx, y: ny });
          }
        }

        if (neighbors.length === 0) {
          // Restart path generation if stuck
          current = { ...start };
          visited = new Set();
          visited.add(`${current.x},${current.y}`);
          path = [current];
          attempts++;
          continue;
        }

        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        visited.add(`${next.x},${next.y}`);
        path.push(next);
        current = next;
      }

      // 2. Fill the path with correct pipe types
      for (let i = 0; i < path.length; i++) {
        const curr = path[i];
        const prev = path[i - 1];
        const next = path[i + 1];

        const openings = [false, false, false, false];
        if (prev) {
          if (prev.x < curr.x) openings[3] = true; // Left
          else if (prev.x > curr.x) openings[1] = true; // Right
          else if (prev.y < curr.y) openings[0] = true; // Top
          else if (prev.y > curr.y) openings[2] = true; // Bottom
        }
        
        // Start node: MUST connect to top
        if (i === 0) {
          openings[0] = true;
        }

        if (next) {
          if (next.x < curr.x) openings[3] = true;
          else if (next.x > curr.x) openings[1] = true;
          else if (next.y < curr.y) openings[0] = true;
          else if (next.y > curr.y) openings[2] = true;
        } else {
          // End node: MUST connect to bottom
          openings[2] = true;
        }

        const openCount = openings.filter(o => o).length;
        let type = 'STRAIGHT';
        if (openCount === 2) {
          const isOpposite = (openings[0] && openings[2]) || (openings[1] && openings[3]);
          type = isOpposite ? 'STRAIGHT' : 'L_SHAPE';
        } else if (openCount >= 3) {
          type = 'T_SHAPE';
        }

        // Determine correct rotation to match openings
        let rotation = 0;
        for (let r = 0; r < 4; r++) {
          if (JSON.stringify(rotateOpenings(PIPE_TYPES[type].openings, r)) === JSON.stringify(openings)) {
            rotation = r;
            break;
          }
        }

        let sourceDir = null;
        if (i === 0) {
          if (curr.y === 0) sourceDir = 0;
          else if (curr.y === rows - 1) sourceDir = 2;
          else if (curr.x === 0) sourceDir = 3;
          else if (curr.x === cols - 1) sourceDir = 1;
        }

        let sinkDir = null;
        if (i === path.length - 1) {
          if (curr.y === 0) sinkDir = 0;
          else if (curr.y === rows - 1) sinkDir = 2;
          else if (curr.x === 0) sinkDir = 3;
          else if (curr.x === cols - 1) sinkDir = 1;
        }

        newGrid[curr.y][curr.x] = {
          type,
          rotation,
          openings: [...openings],
          isSource: curr.x === start.x && curr.y === start.y,
          isSink: curr.x === end.x && curr.y === end.y,
          sourceDir,
          sinkDir
        };
      }

      // 3. Fill the rest with random pipes
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (newGrid[y][x].type === 'EMPTY') {
            const types = ['STRAIGHT', 'L_SHAPE', 'T_SHAPE'];
            const type = types[Math.floor(Math.random() * types.length)];
            const rotation = Math.floor(Math.random() * 4);
            newGrid[y][x] = {
              type,
              rotation,
              openings: rotateOpenings(PIPE_TYPES[type].openings, rotation),
              isSource: x === start.x && y === start.y,
              isSink: x === end.x && y === end.y
            };
          }
        }
      }

      // 4. Randomize all rotations
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cell = newGrid[y][x];
          const randomRot = Math.floor(Math.random() * 4);
          cell.rotation = (cell.rotation + randomRot) % 4;
          cell.openings = rotateOpenings(PIPE_TYPES[cell.type].openings, cell.rotation);
        }
      }

      return newGrid;
    };

    setGrid(generateSolvableGrid());
  };

  const rotateOpenings = (openings, rot) => {
    let result = [...openings];
    for (let i = 0; i < rot; i++) {
      // CW rotation: [T, R, B, L] -> [L, T, R, B]
      result = [result[3], result[0], result[1], result[2]];
    }
    return result;
  };

  const handleCellClick = (x, y) => {
    if (gameState !== 'PLAYING') return;
    
    // Play sound "Cạch" - fallback to console if sound not found
    try { 
        const audio = new Audio('/assets/sounds/click.mp3');
        audio.volume = 0.3;
        audio.play(); 
    } catch(e) {}

    const newGrid = [...grid];
    const cell = { ...newGrid[y][x] };
    if (cell.type === 'EMPTY') return;

    cell.rotation = (cell.rotation + 1) % 4;
    cell.openings = rotateOpenings(PIPE_TYPES[cell.type].openings, 1); // Only rotate 1 step CW
    // Actually rotateOpenings logic above is correct if we pass the total rotation, 
    // but here we just need to rotate the current openings by 1 step.
    
    // Corrected logic:
    const oldOpenings = grid[y][x].openings;
    cell.openings = [oldOpenings[3], oldOpenings[0], oldOpenings[1], oldOpenings[2]];
    
    newGrid[y][x] = cell;
    setGrid(newGrid);
  };

  const checkConnection = () => {
    const visited = Array(currentLevel.rows).fill(null).map(() => Array(currentLevel.cols).fill(false));
    const path = [];
    
    const dfs = (x, y) => {
      if (x < 0 || x >= currentLevel.cols || y < 0 || y >= currentLevel.rows) return false;
      if (visited[y][x] || grid[y][x].type === 'EMPTY') return false;
      
      visited[y][x] = true;
      path.push({ x, y });

      if (x === currentLevel.end.x && y === currentLevel.end.y) return true;

      const cell = grid[y][x];
      const directions = [
        { dx: 0, dy: -1, opIdx: 0, oppIdx: 2 }, // Top
        { dx: 1, dy: 0, opIdx: 1, oppIdx: 3 },  // Right
        { dx: 0, dy: 1, opIdx: 2, oppIdx: 0 },  // Bottom
        { dx: -1, dy: 0, opIdx: 3, oppIdx: 1 }  // Left
      ];

      for (const dir of directions) {
        if (cell.openings[dir.opIdx]) {
          const nx = x + dir.dx;
          const ny = y + dir.dy;
          if (nx >= 0 && nx < currentLevel.cols && ny >= 0 && ny < currentLevel.rows) {
            const nextCell = grid[ny][nx];
            if (nextCell.type !== 'EMPTY' && nextCell.openings[dir.oppIdx]) {
              if (dfs(nx, ny)) return true;
            }
          }
        }
      }
      return false;
    };

    const success = dfs(currentLevel.start.x, currentLevel.start.y);
    return { success, path };
  };

  const handleLeverAction = () => {
    if (gameState !== 'PLAYING') return;
    setIsLeverDown(true);
    setGameState('FLOWING');

    const { success, path } = checkConnection();
    
    // Clear old particles before starting new flow
    particles.current = [];
    
    // Start flow animation
    initParticles(path, success);
    
    // Play flow sound
    try {
        const audio = new Audio('/assets/sounds/water.mp3');
        audio.volume = 0.5;
        audio.play();
    } catch(e) {}

    setTimeout(() => {
      if (success) {
        setGameState('WON');
      } else {
        setGameState('LOST');
      }
      setIsLeverDown(false);
    }, 2500);
  };

  const initParticles = (path, success) => {
    particles.current = [];
    let displayPath = [...path];
    if (displayPath.length === 0) {
      displayPath = [{x: currentLevel.start.x, y: currentLevel.start.y}];
    }

    // Add entrance point (from faucet above)
    const entrance = { x: currentLevel.start.x, y: -0.6 };
    displayPath.unshift(entrance);

    // Add exit point (into cup below) if success
    if (success) {
      const exit = { x: currentLevel.end.x, y: currentLevel.rows - 0.4 };
      displayPath.push(exit);
    }
    
    for (let i = 0; i < 150; i++) {
      particles.current.push({
        path: displayPath,
        progress: -Math.random() * 3,
        speed: 0.04 + Math.random() * 0.02,
        success,
        offset: { x: (Math.random() - 0.5) * 8, y: (Math.random() - 0.5) * 8 }
      });
    }
  };

  useEffect(() => {
    if (gameState === 'FLOWING') {
      requestRef.current = requestAnimationFrame(animateFlow);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  const animateFlow = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, 500, 600);

    const boardWidth = currentLevel.cols * 65 - 5;
    const boardHeight = currentLevel.rows * 65 - 5;
    const boardX = (500 - boardWidth) / 2;
    const boardY = 80 + 40 + 5; // top + FaucetArea height + margin

    particles.current.forEach(p => {
      p.progress += p.speed;
      if (p.progress < 0) return;
      
      const step = Math.floor(p.progress);
      const subProgress = p.progress % 1;
      
      if (step < p.path.length - 1) {
        const curr = p.path[step];
        const next = p.path[step + 1];
        
        const x = boardX + (curr.x * 65 + 30) + (next.x - curr.x) * 65 * subProgress;
        const y = boardY + (curr.y * 65 + 30) + (next.y - curr.y) * 65 * subProgress;
        
        ctx.fillStyle = '#4ecdc4';
        ctx.beginPath();
        ctx.arc(x + p.offset.x, y + p.offset.y, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (!p.success && step === p.path.length - 1) {
          // Leak at the end of partial path
          const last = p.path[p.path.length - 1];
          const x = boardX + last.x * 65 + 30 + (Math.random() - 0.5) * 20 * subProgress;
          const y = boardY + last.y * 65 + 30 + (Math.random() - 0.5) * 20 * subProgress;
          ctx.fillStyle = '#ff7675';
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
      }
    });

    requestRef.current = requestAnimationFrame(animateFlow);
  };

  return (
    <Container>
      <BoardBackground />
      <HUD>
        <LevelInfo>HYDRAULIC MECHANIC - LV {level}/10</LevelInfo>
        <Status $active={gameState === 'PLAYING'}>
          {gameState === 'FLOWING' ? 'SYSTEM FLOWING...' : 'READY TO CONNECT'}
        </Status>
      </HUD>

      <GameContainer>
        <FaucetArea $cols={currentLevel.cols}>
          <canvas 
            width={60} height={40}
            style={{ position: 'absolute', left: currentLevel.start.x * 65 }}
            ref={el => {
              if (el) {
                const ctx = el.getContext('2d');
                ctx.clearRect(0, 0, 60, 40);
                ctx.save();
                ctx.translate(30, 40);
                
                // Faucet Body
                ctx.fillStyle = '#95a5a6';
                ctx.strokeStyle = '#2c3e50';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(-12, -32, 24, 12, 3);
                ctx.fill(); ctx.stroke();
                
                // Faucet Spout
                ctx.beginPath();
                ctx.moveTo(-6, -20); ctx.lineTo(-6, -8);
                ctx.lineTo(6, -8); ctx.lineTo(6, -20);
                ctx.fill(); ctx.stroke();
                
                // Knob
                ctx.fillStyle = '#e74c3c';
                ctx.beginPath(); ctx.arc(0, -32, 5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
                
                // Water indicator glow
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#4ecdc4';
                ctx.fillStyle = '#4ecdc4';
                ctx.beginPath(); ctx.arc(0, -4, 4, 0, Math.PI*2); ctx.fill();
                
                ctx.restore();
              }
            }}
          />
        </FaucetArea>

        <GameBoard $cols={currentLevel.cols} $rows={currentLevel.rows}>
          {grid.map((row, y) => row.map((cell, x) => (
            <PipeCell key={`${x}-${y}`} onClick={() => handleCellClick(x, y)}>
              <canvas 
                width={60} height={60} 
                ref={el => {
                  if (el) {
                    const ctx = el.getContext('2d');
                    ctx.clearRect(0, 0, 60, 60);
                    
                    // Metal gradient
                    const grad = ctx.createLinearGradient(0, 0, 60, 60);
                    grad.addColorStop(0, '#636e72');
                    grad.addColorStop(0.5, '#b2bec3');
                    grad.addColorStop(1, '#2d3436');
                    
                    ctx.save();
                    ctx.translate(30, 30);
                    ctx.rotate(cell.rotation * Math.PI / 2);
                    ctx.translate(-30, -30);
                    PIPE_TYPES[cell.type].draw(ctx, 60, grad);
                    ctx.restore();
                  }
                }}
              />
            </PipeCell>
          )))}
        </GameBoard>

        <CupArea $cols={currentLevel.cols}>
          <canvas 
            width={60} height={60}
            style={{ position: 'absolute', left: currentLevel.end.x * 65 }}
            ref={el => {
              if (el) {
                const ctx = el.getContext('2d');
                ctx.clearRect(0, 0, 60, 60);
                ctx.save();
                ctx.translate(30, 0);
                
                // Glass/Cup
                ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.strokeStyle = '#ecf0f1';
                ctx.lineWidth = 2;
                
                ctx.beginPath();
                ctx.moveTo(-18, 10);
                ctx.lineTo(18, 10);
                ctx.lineTo(14, 32);
                ctx.lineTo(-14, 32);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                
                // Handle
                ctx.beginPath();
                ctx.arc(18, 21, 6, -Math.PI/2, Math.PI/2);
                ctx.stroke();

                // Liquid inside if won
                if (gameState === 'WON') {
                  ctx.fillStyle = '#4ecdc4';
                  ctx.beginPath();
                  ctx.moveTo(-14, 15); ctx.lineTo(14, 15);
                  ctx.lineTo(12, 30); ctx.lineTo(-12, 30);
                  ctx.closePath();
                  ctx.fill();
                }
                
                ctx.restore();
              }
            }}
          />
        </CupArea>
      </GameContainer>

      <canvas 
        ref={canvasRef} 
        width={500} height={600} 
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: 6 }}
      />

      <LeverWrapper>
        <div style={{color: '#fff', fontSize: 10, fontWeight: 'bold'}}>FLOW</div>
        <LeverSlot>
          <LeverHandle
            drag="y"
            dragConstraints={{ top: 0, bottom: 56 }}
            dragElastic={0.1}
            animate={{ y: isLeverDown ? 56 : 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 30) handleLeverAction();
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          />
        </LeverSlot>
        <div style={{color: '#fff', fontSize: 10, fontWeight: 'bold'}}>INIT</div>
      </LeverWrapper>

      <AnimatePresence>
        {gameState === 'START' && (
          <Overlay as={motion.div} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <h2 style={{color: '#4ecdc4', letterSpacing: 2}}>HYDRAULIC MECHANIC</h2>
            <p style={{fontSize: 14, lineHeight: 1.6}}>
              Kết nối các đoạn ống từ <span style={{color: '#4ecdc4'}}>Nguồn</span> đến <span style={{color: '#ff7675'}}>Đầu ra</span>.<br/>
              Click vào ống để xoay 90°.<br/>
              Gạt cần xuống để kích hoạt dòng chảy.
            </p>
            <Button onClick={() => setGameState('PLAYING')}>BẮT ĐẦU</Button>
          </Overlay>
        )}

        {gameState === 'WON' && (
          <Overlay as={motion.div} initial={{opacity:0}} animate={{opacity:1}}>
            <h2 style={{color: '#4ecdc4'}}>SUCCESS!</h2>
            <p>Dòng chảy đã được khơi thông hoàn hảo.</p>
            <Button onClick={() => level < 10 ? (setLevel(l => l + 1), setGameState('START')) : setLevel(1)}>
              {level === 10 ? 'HOÀN THÀNH TẤT CẢ' : 'TIẾP THEO'}
            </Button>
          </Overlay>
        )}

        {gameState === 'LOST' && (
          <Overlay as={motion.div} initial={{opacity:0}} animate={{opacity:1}}>
            <h2 style={{color: '#ff6b6b'}}>LEAK DETECTED!</h2>
            <p>Hệ thống bị rò rỉ. Hãy kiểm tra lại các mối nối.</p>
            <Button onClick={() => setGameState('PLAYING')}>THỬ LẠI</Button>
          </Overlay>
        )}
      </AnimatePresence>
    </Container>
  );
};

export default HydraulicFlow;
