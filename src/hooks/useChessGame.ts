// bloom-deps: react@^18

import { useState, useCallback } from 'react';
import { GameState, Position, Move } from '../chess/types';
import { createInitialGameState } from '../chess/types';
import { getLegalMoves, applyMove } from '../chess/gameLogic';
import { GameStatusResult, getGameStatus } from '../chess/gameStatus';

export interface UseChessGameReturn {
  gameState: GameState;
  selectedPosition: Position | null;
  validMoves: Move[];
  gameStatus: GameStatusResult;
  handleSquareClick: (position: Position) => void;
  resetGame: () => void;
}

export function useChessGame(): UseChessGameReturn {
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState());
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);

  const gameStatus: GameStatusResult = getGameStatus(gameState);

  const handleSquareClick = useCallback(
    (position: Position) => {
      if (typeof position !== 'object' || position === null) {
        throw new TypeError('position must be a non-null object');
      }
      if (typeof position.row !== 'number' || typeof position.col !== 'number') {
        throw new TypeError('position.row and position.col must be numbers');
      }

      // If game is over, ignore clicks
      if (gameStatus.status === 'checkmate' || gameStatus.status === 'stalemate') {
        return;
      }

      const { row, col } = position;
      const board = gameState.board;
      const clickedSquare = board[row]?.[col];

      // Check if this click is on a valid move target
      if (selectedPosition !== null) {
        const isValidTarget = validMoves.some(
          (move) => move.to.row === row && move.to.col === col
        );

        if (isValidTarget) {
          // Apply the move
          try {
            const newGameState = applyMove(gameState, selectedPosition, position);
            setGameState(newGameState);
          } catch (err) {
            // Log and rethrow so callers are aware of failures
            console.error('Failed to apply move:', err);
            throw err;
          }
          setSelectedPosition(null);
          setValidMoves([]);
          return;
        }

        // Clicked on another friendly piece — switch selection
        if (
          clickedSquare !== null &&
          clickedSquare !== undefined &&
          typeof clickedSquare === 'object' &&
          'color' in clickedSquare &&
          clickedSquare.color === gameState.activeColor
        ) {
          try {
            const moves = getLegalMoves(gameState, position);
            setSelectedPosition(position);
            setValidMoves(moves);
          } catch (err) {
            console.error('Failed to get legal moves:', err);
            throw err;
          }
          return;
        }

        // Clicked on an invalid target — clear selection
        setSelectedPosition(null);
        setValidMoves([]);
        return;
      }

      // No piece currently selected — try to select a friendly piece
      if (
        clickedSquare !== null &&
        clickedSquare !== undefined &&
        typeof clickedSquare === 'object' &&
        'color' in clickedSquare &&
        clickedSquare.color === gameState.activeColor
      ) {
        try {
          const moves = getLegalMoves(gameState, position);
          setSelectedPosition(position);
          setValidMoves(moves);
        } catch (err) {
          console.error('Failed to get legal moves:', err);
          throw err;
        }
        return;
      }

      // Clicked on empty square or enemy piece with nothing selected — do nothing
      setSelectedPosition(null);
      setValidMoves([]);
    },
    [gameState, selectedPosition, validMoves, gameStatus.status]
  );

  const resetGame = useCallback(() => {
    try {
      const freshState = createInitialGameState();
      setGameState(freshState);
      setSelectedPosition(null);
      setValidMoves([]);
    } catch (err) {
      console.error('Failed to reset game:', err);
      throw err;
    }
  }, []);

  return {
    gameState,
    selectedPosition,
    validMoves,
    gameStatus,
    handleSquareClick,
    resetGame,
  };
}