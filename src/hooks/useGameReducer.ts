// bloom-deps: react@^18

import { useState, useCallback } from 'react';
import { GameState, Position, Move } from '../types';
import { createInitialState } from '../types';
import { getLegalMoves } from '../moves/legalMoves';
import { applyMove } from '../moves/applyMove';
import { detectGameStatus } from '../detection/gameStatus';

export function useGameReducer(): {
  state: GameState;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  handleCellClick: (pos: Position) => void;
  resetGame: () => void;
} {
  const [state, setState] = useState<GameState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMovesForSelected, setLegalMovesForSelected] = useState<Move[]>([]);

  const handleCellClick = useCallback(
    (pos: Position): void => {
      // Validate bounds without throwing
      if (
        !Number.isInteger(pos.row) ||
        !Number.isInteger(pos.col) ||
        pos.row < 0 ||
        pos.row > 9 ||
        pos.col < 0 ||
        pos.col > 8
      ) {
        return;
      }

      // Use functional setState to get the latest state snapshot
      setState((currentState) => {
        if (currentState.gameOver) {
          return currentState;
        }

        const { board, activeColor } = currentState;
        const cellPiece = board[pos.row][pos.col];

        if (selectedPos === null) {
          // No piece currently selected
          if (cellPiece !== null && cellPiece.color === activeColor) {
            // Select this piece
            const moves = getLegalMoves(board, activeColor, pos);
            setSelectedPos(pos);
            setLegalMovesForSelected(moves);
          }
          // Otherwise do nothing
          return currentState;
        } else {
          // A piece is currently selected
          if (pos.row === selectedPos.row && pos.col === selectedPos.col) {
            // Clicked same square — deselect
            setSelectedPos(null);
            setLegalMovesForSelected([]);
            return currentState;
          }

          // Check if pos is a legal destination
          const legalMove = legalMovesForSelected.find(
            (m) => m.to.row === pos.row && m.to.col === pos.col
          );

          if (legalMove !== undefined) {
            // Execute the move
            const newBoard = applyMove(board, { from: selectedPos, to: pos });
            const newActiveColor: 'red' | 'black' = activeColor === 'red' ? 'black' : 'red';
            const status = detectGameStatus(newBoard, activeColor);

            setSelectedPos(null);
            setLegalMovesForSelected([]);

            return {
              ...currentState,
              board: newBoard,
              activeColor: newActiveColor,
              isCheck: status.isCheck,
              isCheckmate: status.isCheckmate,
              isStalemate: status.isStalemate,
              gameOver: status.gameOver,
              winner: status.winner,
            };
          } else if (cellPiece !== null && cellPiece.color === activeColor) {
            // Switch selection to the new piece
            const moves = getLegalMoves(board, activeColor, pos);
            setSelectedPos(pos);
            setLegalMovesForSelected(moves);
            return currentState;
          } else {
            // Deselect
            setSelectedPos(null);
            setLegalMovesForSelected([]);
            return currentState;
          }
        }
      });
    },
    [selectedPos, legalMovesForSelected]
  );

  const resetGame = useCallback((): void => {
    setState(createInitialState());
    setSelectedPos(null);
    setLegalMovesForSelected([]);
  }, []);

  return {
    state,
    selectedPos,
    legalMovesForSelected,
    handleCellClick,
    resetGame,
  };
}