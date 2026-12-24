// bloom-deps: react@^18
import React from 'react';
import { XiangqiGame } from './ui/XiangqiGame';

export const App: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px' }}>
      <h1>Xiangqi</h1>
      <XiangqiGame />
    </div>
  );
};

export default App;