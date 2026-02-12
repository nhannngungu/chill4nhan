import React, { useState } from 'react';
import styled from 'styled-components';

const MatrixBg = styled.div`
  background: #000;
  color: #0f0;
  font-family: monospace;
  padding: 20px;
  height: 250px;
  overflow: hidden;
  position: relative;
`;

const Input = styled.input`
  background: transparent;
  border: 1px solid #0f0;
  color: #0f0;
  padding: 10px;
  width: 100%;
  margin-top: 20px;
  font-family: monospace;
  font-size: 16px;
  outline: none;
`;

const FinalDecryption = () => {
  const [code, setCode] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code === 'COFFEE') { // Example password
      setUnlocked(true);
    } else {
      alert('ACCESS DENIED');
      setCode('');
    }
  };

  return (
    <div>
      <MatrixBg>
        {unlocked ? (
          <div style={{ color: '#fff', textAlign: 'center', marginTop: 50 }}>
            <h1>SYSTEM UNLOCKED</h1>
            <p>Welcome back, Master Barista.</p>
          </div>
        ) : (
          <>
            <div>Encrypting connection...</div>
            <div>Loading modules...</div>
            <div style={{ opacity: 0.5 }}>
              Hint: The password is the essence of life. (6 letters)
            </div>
            <form onSubmit={handleSubmit}>
              <Input 
                autoFocus
                placeholder="ENTER DECRYPTION KEY" 
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
              />
            </form>
          </>
        )}
      </MatrixBg>
    </div>
  );
};

export default FinalDecryption;
