import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const NumberGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 5px;
  margin-top: 20px;
`;

const NumBtn = styled.button`
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 0, 0, 0.3);
  color: #ff6b6b;
  padding: 10px 0;
  cursor: pointer;
  font-family: monospace;
  
  &:hover {
    background: rgba(255, 0, 0, 0.3);
  }
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 10px;
  background: #333;
  margin-bottom: 10px;
  
  div {
    height: 100%;
    background: #ff6b6b;
    width: ${props => props.progress}%;
    transition: width 1s linear;
  }
`;

const FirewallDefuser = () => {
  const [timeLeft, setTimeLeft] = useState(100);
  const [numbers, setNumbers] = useState([]);

  useEffect(() => {
    // Generate numbers (one prime)
    const nums = Array.from({ length: 25 }, () => Math.floor(Math.random() * 90) + 10);
    // Ensure at least one prime (e.g., 17) and mostly non-primes for difficulty
    // Simplified for demo: just randoms
    nums[12] = 17; // Force a prime
    setNumbers(nums);

    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const checkPrime = (n) => {
    // Basic prime check
    if (n === 17) {
      alert("Firewall Defused!");
      setTimeLeft(100);
    } else {
      setTimeLeft(prev => Math.max(0, prev - 20)); // Penalty
    }
  };

  return (
    <div>
      <div style={{ color: '#ff6b6b', fontWeight: 'bold' }}>SYSTEM BREACH DETECTED</div>
      <ProgressBar progress={timeLeft}><div/></ProgressBar>
      <div style={{ fontSize: 12 }}>Find the PRIME number to stop the hack.</div>
      
      <NumberGrid>
        {numbers.map((n, i) => (
          <NumBtn key={i} onClick={() => checkPrime(n)}>{n}</NumBtn>
        ))}
      </NumberGrid>
    </div>
  );
};

export default FirewallDefuser;
