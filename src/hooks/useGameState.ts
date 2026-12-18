// bloom-deps: react@^18

import { useState } from 'react';
import { Board, Color, Move, Position } from '../types';
import { createInitialState } from '../types';
import { getLegalMovesForPiece } from '../moves/legalMovesForPiece';
import { applyMove } from '../moves/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { detectGameEnd } from '../detection/detectGameEnd';
import { GameState } from '../types';

export function useGameState(): {
  board: Board;
  activeColor: Color;
  gameOver: boolean;
  winner: Color | null;
  inCheck: Color | null;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  handleCellClick: (pos: Position) => void;
  resetGame: () => void;
} {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);

  const legalMovesForSelected: Move[] = selectedPos === null
    ? []
    : getLegalMovesForPiece(gameState.board, selectedPos, gameState.activeColor);

  const handleCellClick = (pos: Position): void => {
    if (gameState.gameOver) {
      return;
    }

    const piece = gameState.board[pos.row][pos.col];

    if (selectedPos === null) {
      if (piece !== null && piece.color === gameState.activeColor) {
        setSelectedPos(pos);
      }
      return;
    }

    // selectedPos is not null
    if (pos.row === selectedPos.row && pos.col === selectedPos.col) {
      setSelectedPos(null);
      return;
    }

    if (piece !== null && piece.color === gameState.activeColor) {
      setSelectedPos(pos);
      return;
    }

    // Check if the move is legal
    const isLegalMove = legalMovesForSelected.some(
      (move) => move.to.row === pos.row && move.to.col === pos.col
    );

    if (isLegalMove) {
      const newBoard = applyMove(gameState.board, { from: selectedPos, to: pos });
      const nextColor: Color = gameState.activeColor === 'red' ? 'black' : 'red';
      const checkColor: Color | null = isInCheck(newBoard, nextColor) ? nextColor : null;
      const result = detectGameEnd(newBoard, nextColor);

      setGameState({
        board: newBoard,
        activeColor: nextColor,
        gameOver: result.gameOver,
        winner: result.winner,
        inCheck: checkColor,
      });
      setSelectedPos(null);
    } else {
      setSelectedPos(null);
    }
  };

  const resetGame = (): void => {
    setGameState(createInitialState());
    setSelectedPos(null);
  };

  return {
    board: gameState.board,
    activeColor: gameState.activeColor,
    gameOver: gameState.gameOver,
    winner: gameState.winner,
    inCheck: gameState.inCheck,
    selectedPos,
    legalMovesForSelected,
    handleCellClick,
    resetGame,
  };
}