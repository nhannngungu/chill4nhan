import React from 'react';
import styled from 'styled-components';

const WindowFrame = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #000;
  z-index: 0;
  overflow: hidden;
`;

const CityBackground = styled.div`
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, #0f2027, #203a43, #2c5364);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: 0.8;
`;

const RainLayer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('/assets/images/rain-texture.png'); 
  background-size: cover;
  background-position: center;
  opacity: 1; /* Increased opacity since it is the main visual now */
  pointer-events: none;
`;

const WindowView = () => {
  return (
    <WindowFrame>
      <CityBackground>
        {/* Title removed or kept based on preference, keeping it subtle for now */}
        <h1 style={{ color: '#fff', opacity: 0.5, marginBottom: '50px', zIndex: 1 }}>Rainy City View</h1>
        <RainLayer />
      </CityBackground>
    </WindowFrame>
  );
};

export default WindowView;
