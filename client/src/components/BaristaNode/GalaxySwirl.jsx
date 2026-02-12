import React, { useRef, useEffect } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Canvas = styled.canvas`
  background: #000;
  border-radius: 50%;
  cursor: grab;
  box-shadow: 0 0 20px #4b0082;
`;

const GalaxySwirl = () => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let angle = 0;
    
    // Initialize stars
    for (let i = 0; i < 200; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        color: `hsl(${Math.random() * 60 + 200}, 80%, 80%)`,
        radius: Math.random() * 100 + 20, // Distance from center
        theta: Math.random() * Math.PI * 2
      });
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      stars.forEach(star => {
        star.theta += 0.02; // Rotation speed
        star.radius -= 0.1; // Spiral in
        if (star.radius < 0) star.radius = 140; // Reset
        
        const x = cx + Math.cos(star.theta + angle) * star.radius;
        const y = cy + Math.sin(star.theta + angle) * star.radius;
        
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.fill();
      });
      
      requestAnimationFrame(animate);
    };
    
    animate();
    
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const x = e.clientX - rect.left - cx;
      const y = e.clientY - rect.top - cy;
      angle = Math.atan2(y, x);
    };
    
    canvas.addEventListener('mousemove', handleMouseMove);
    return () => canvas.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <Container>
      <Canvas ref={canvasRef} width={300} height={300} />
      <div style={{ marginTop: 10, color: '#aaa', fontSize: 12 }}>Stir the galaxy</div>
    </Container>
  );
};

export default GalaxySwirl;
