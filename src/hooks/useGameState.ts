// bloom-deps: react@^18

import { useState, useCallback } from 'react';
import { GameState, Position, Move } from '../types';
import { createInitialGameState } from '../types';
import { getAllLegalMoves } from '../moves/getAllLegalMoves';
import { applyMove } from '../moves/applyMove';
import { detectGameEnd } from '../detection/detectGameEnd';

export function useGameState(): {
  gameState: GameState;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  handleCellClick: (pos: Position) => void;
  handleNewGame: () => void;
} {
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMovesForSelected, setLegalMovesForSelected] = useState<Move[]>([]);

  // Removed dead-code handleCellClick placeholder — handleCellClickImpl is used instead.

  // Restructure: implement handleCellClick directly with captured state
  // We need fresh state values, so we use a pattern where we read from refs
  // or accept that useCallback deps include the state values.

  const handleCellClickImpl = useCallback((pos: Position): void => {
    // Early return if game is over — do NOT call any setState
    if (gameState.gameOver) {
      return;
    }

    const { board, activeColor } = gameState;

    if (selectedPos === null) {
      // No piece selected
      const piece = (pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8)
        ? board[pos.row]?.[pos.col]
        : null;

      if (piece == null || piece.color !== activeColor) {
        // No-op
        return;
      }

      // Select the piece
      const allLegal = getAllLegalMoves(board, activeColor);
      const filtered = allLegal.filter(
        m => m.from.row === pos.row && m.from.col === pos.col
      );
      setSelectedPos(pos);
      setLegalMovesForSelected(filtered);
    } else {
      // A piece is already selected
      const isSameCell = pos.row === selectedPos.row && pos.col === selectedPos.col;

      if (isSameCell) {
        // Deselect
        setSelectedPos(null);
        setLegalMovesForSelected([]);
        return;
      }

      const targetPiece = (pos.row >= 0 && pos.row <= 9 && pos.col >= 0 && pos.col <= 8)
        ? board[pos.row]?.[pos.col]
        : undefined;

      // Priority: (b) friendly piece re-selection before (c) move application
      if (targetPiece != null && targetPiece.color === activeColor) {
        // Re-select friendly piece
        const allLegal = getAllLegalMoves(board, activeColor);
        const filtered = allLegal.filter(
          m => m.from.row === pos.row && m.from.col === pos.col
        );
        setSelectedPos(pos);
        setLegalMovesForSelected(filtered);
        return;
      }

      // Check if pos is a legal move target
      const matchingMove = legalMovesForSelected.find(
        m => m.to.row === pos.row && m.to.col === pos.col
      );

      if (matchingMove != null) {
        // Apply the move
        const newBoard = applyMove(board, matchingMove);
        const newActive = activeColor === 'red' ? 'black' : 'red';
        const result = detectGameEnd(newBoard, newActive);

        setGameState({
          board: newBoard,
          activeColor: newActive,
          isCheck: result.isCheck,
          isCheckmate: result.isCheckmate,
          isStalemate: result.isStalemate,
          gameOver: result.isCheckmate || result.isStalemate,
          winner: result.winner,
        });
        setSelectedPos(null);
        setLegalMovesForSelected([]);
        return;
      }

      // Not a legal move target, not a friendly piece, not same cell => deselect
      setSelectedPos(null);
      setLegalMovesForSelected([]);
    }
  }, [gameState, selectedPos, legalMovesForSelected]);

  const handleNewGame = useCallback((): void => {
    setGameState(createInitialGameState());
    setSelectedPos(null);
    setLegalMovesForSelected([]);
  }, []);

  return {
    gameState,
    selectedPos,
    legalMovesForSelected,
    handleCellClick: handleCellClickImpl,
    handleNewGame,
  };
}