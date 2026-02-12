import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  width: 400px;
  height: 500px;
  background: #1e272e;
  position: relative;
`;

const Canvas = styled.canvas`
  background: #1e272e;
  display: block;
`;

const BreakoutBarista = () => {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [win, setWin] = useState(false);

  // Game constants
  const paddleHeight = 10;
  const paddleWidth = 75;
  const brickRowCount = 5;
  const brickColumnCount = 7; // 400 / 7 approx 57
  const brickWidth = 45;
  const brickHeight = 20;
  const brickPadding = 10;
  const brickOffsetTop = 30;
  const brickOffsetLeft = 10;

  const gameState = useRef({
    x: 200, y: 450,
    dx: 3, dy: -3,
    paddleX: 162,
    bricks: [],
    rightPressed: false,
    leftPressed: false
  });

  useEffect(() => {
    initBricks();
    const animationId = requestAnimationFrame(draw);
    
    window.addEventListener('keydown', keyDownHandler);
    window.addEventListener('keyup', keyUpHandler);
    
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', keyDownHandler);
      window.removeEventListener('keyup', keyUpHandler);
    };
  }, []); // Run once on mount

  // But we need to handle restart, so let's wrap logic
  
  const initBricks = () => {
    let newBricks = [];
    for(let c=0; c<brickColumnCount; c++) {
      newBricks[c] = [];
      for(let r=0; r<brickRowCount; r++) {
        newBricks[c][r] = { x: 0, y: 0, status: 1 };
      }
    }
    gameState.current.bricks = newBricks;
  };

  const keyDownHandler = (e) => {
    if(e.key === "Right" || e.key === "ArrowRight" || e.key === 'd' || e.key === 'D') gameState.current.rightPressed = true;
    else if(e.key === "Left" || e.key === "ArrowLeft" || e.key === 'a' || e.key === 'A') gameState.current.leftPressed = true;
  };

  const keyUpHandler = (e) => {
    if(e.key === "Right" || e.key === "ArrowRight" || e.key === 'd' || e.key === 'D') gameState.current.rightPressed = false;
    else if(e.key === "Left" || e.key === "ArrowLeft" || e.key === 'a' || e.key === 'A') gameState.current.leftPressed = false;
  };
  
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const { bricks, x, y, dx, dy, paddleX } = gameState.current;

    // Draw Bricks
    let activeBricks = 0;
    for(let c=0; c<brickColumnCount; c++) {
      for(let r=0; r<brickRowCount; r++) {
        if(bricks[c][r].status === 1) {
          activeBricks++;
          const brickX = (c*(brickWidth+brickPadding))+brickOffsetLeft;
          const brickY = (r*(brickHeight+brickPadding))+brickOffsetTop;
          bricks[c][r].x = brickX;
          bricks[c][r].y = brickY;
          ctx.beginPath();
          ctx.rect(brickX, brickY, brickWidth, brickHeight);
          ctx.fillStyle = "#0097e6";
          ctx.fill();
          ctx.closePath();
        }
      }
    }
    
    if (activeBricks === 0 && x > 0) { // Simple win check
       // Trigger win state
    }

    // Draw Ball
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI*2);
    ctx.fillStyle = "#e1b12c"; // Coffee bean color
    ctx.fill();
    ctx.closePath();

    // Draw Paddle
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height-paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "#f5f6fa";
    ctx.fill();
    ctx.closePath();

    // Collision Detection
    // Wall
    if(x + dx > canvas.width-8 || x + dx < 8) gameState.current.dx = -dx;
    if(y + dy < 8) gameState.current.dy = -dy;
    else if(y + dy > canvas.height-8) {
      if(x > paddleX && x < paddleX + paddleWidth) {
        gameState.current.dy = -dy; // Bounce paddle
      } else {
        // Lose life logic here, for now just reset pos
        gameState.current.x = 200;
        gameState.current.y = 450;
        gameState.current.dy = -3;
        // Decrease life
      }
    }
    
    // Bricks Collision
    for(let c=0; c<brickColumnCount; c++) {
      for(let r=0; r<brickRowCount; r++) {
        let b = bricks[c][r];
        if(b.status === 1) {
          if(x > b.x && x < b.x+brickWidth && y > b.y && y < b.y+brickHeight) {
            gameState.current.dy = -gameState.current.dy;
            b.status = 0;
            setScore(s => s+10);
          }
        }
      }
    }

    // Move Paddle
    if(gameState.current.rightPressed && paddleX < canvas.width-paddleWidth) {
      gameState.current.paddleX += 5;
    }
    else if(gameState.current.leftPressed && paddleX > 0) {
      gameState.current.paddleX -= 5;
    }

    gameState.current.x += gameState.current.dx;
    gameState.current.y += gameState.current.dy;

    requestAnimationFrame(draw);
  };

  return (
    <Container>
      <div style={{color:'white', position:'absolute', top:5, left:10}}>Score: {score}</div>
      <Canvas ref={canvasRef} width={400} height={500} />
    </Container>
  );
};

export default BreakoutBarista;