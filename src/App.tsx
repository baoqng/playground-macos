// bloom-deps: react@^18

import React from 'react';
import { GameState, Position } from './types';
import { createInitialGameState } from './game/createInitialGameState';
import { handleSquareClick } from './game/handleSquareClick';
import { GameStatusBar } from './ui/GameStatusBar';
import { XiangqiBoard } from './ui/XiangqiBoard';

const App: React.FC = () => {
  const [state, setState] = React.useState<GameState>(createInitialGameState());

  const onSquareClick = (pos: Position): void => {
    const newState = handleSquareClick(state, pos);
    setState(newState);
  };

  const onNewGame = (): void => {
    setState(createInitialGameState());
  };

  return (
    <div className="app-container">
      <style>{`
        .app-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          font-family: sans-serif;
          padding: 20px;
        }
        .xiangqi-board {
          display: flex;
          flex-direction: column;
        }
        .board-row {
          display: flex;
        }
        .square {
          width: 60px;
          height: 60px;
          border: 1px solid #999;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          background-color: #f0d9b5;
          box-sizing: border-box;
        }
        .selected {
          background-color: #ffff00;
        }
        .legal-move {
          background-color: #90EE90;
        }
        .in-check {
          background-color: #ff4444;
        }
        .piece {
          font-size: 28px;
          font-weight: bold;
          user-select: none;
        }
        .red-piece {
          color: #cc0000;
        }
        .black-piece {
          color: #000000;
        }
        .status-bar {
          padding: 10px 20px;
          font-size: 16px;
          text-align: center;
          width: 100%;
        }
        .game-over-banner {
          font-size: 24px;
          font-weight: bold;
          color: red;
          padding: 10px;
        }
        .new-game-button {
          padding: 8px 16px;
          font-size: 16px;
          cursor: pointer;
          margin: 10px;
        }
        .turn-indicator {
          font-size: 18px;
          margin: 5px;
        }
        .check-indicator {
          color: orange;
          font-weight: bold;
        }
      `}</style>
      <GameStatusBar state={state} onNewGame={onNewGame} />
      <XiangqiBoard state={state} onSquareClick={onSquareClick} />
    </div>
  );
};

export default App;