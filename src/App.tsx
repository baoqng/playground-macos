// bloom-deps: react@^18
import React from 'react';
import { useGameState } from './hooks/useGameState';
import GameStyles from './ui/GameStyles';
import GameStatus from './ui/GameStatus';
import GameBoard from './ui/GameBoard';

export default function App(): JSX.Element {
  const { gameState, selectedPos, legalMoves, handleCellClick, resetGame } = useGameState();

  return (
    <div className="game-container">
      <GameStyles />
      <h1>Chinese Chess (Xiangqi)</h1>
      <GameStatus gameState={gameState} onNewGame={resetGame} />
      <GameBoard
        gameState={gameState}
        selectedPos={selectedPos}
        legalMoves={legalMoves}
        onCellClick={handleCellClick}
      />
    </div>
  );
}