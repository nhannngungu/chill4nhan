import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle`
  body {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Courier New', Courier, monospace; // Retro feel
    background-color: #2c3e50;
    color: #ecf0f1;
    overflow: hidden;
  }
  
  * {
    box-sizing: border-box;
    user-select: none;
  }
`;

export default GlobalStyle;
