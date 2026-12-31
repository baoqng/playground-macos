// bloom-deps:
import { useState, useMemo, useCallback } from 'react';
import { GameState, Position, Move } from '../types';
import { createInitialState } from '../types';
import { getAllLegalMoves } from '../moves/allLegalMoves';
import { getLegalMovesForPiece } from '../moves/legalMovesForPiece';
import { applyMove } from '../moves/applyMove';
import { detectGameEnd } from '../detection/detectGameEnd';

export interface UseGameStateReturn {
  gameState: GameState;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  allCurrentLegalMoves: Move[];
  handleCellClick: (pos: Position) => void;
  resetGame: () => void;
}

export function useGameState(): UseGameStateReturn {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);

  const allCurrentLegalMoves = useMemo(
    () => getAllLegalMoves(gameState.board, gameState.activeColor),
    [gameState.board, gameState.activeColor]
  );

  const legalMovesForSelected = useMemo(
    () =>
      selectedPos !== null
        ? getLegalMovesForPiece(gameState.board, selectedPos, allCurrentLegalMoves)
        : [],
    [gameState.board, selectedPos, allCurrentLegalMoves]
  );

  const handleCellClick = useCallback(
    (pos: Position) => {
      if (gameState.gameOver) {
        return;
      }

      const board = gameState.board;
      const activeColor = gameState.activeColor;
      const piece = board[pos.row][pos.col];

      if (selectedPos === null) {
        if (piece !== null && piece.color === activeColor) {
          setSelectedPos(pos);
        }
        return;
      }

      // selectedPos is not null
      if (pos.row === selectedPos.row && pos.col === selectedPos.col) {
        setSelectedPos(null);
        return;
      }

      const isLegalDestination = legalMovesForSelected.some(
        (m) => m.to.row === pos.row && m.to.col === pos.col
      );

      if (isLegalDestination) {
        const newBoard = applyMove(board, { from: selectedPos, to: pos });
        const nextColor = activeColor === 'red' ? 'black' : 'red';
        const result = detectGameEnd(newBoard, nextColor);

        setGameState({
          board: newBoard,
          activeColor: nextColor,
          isCheck: result.isCheck,
          checkedGeneralPos: result.checkedGeneralPos,
          isCheckmate: result.isCheckmate,
          isStalemate: result.isStalemate,
          gameOver: result.isCheckmate || result.isStalemate,
          winner: result.winner,
        });
        setSelectedPos(null);
        return;
      }

      if (piece !== null && piece.color === activeColor) {
        setSelectedPos(pos);
        return;
      }

      setSelectedPos(null);
    },
    [gameState, selectedPos, legalMovesForSelected]
  );

  const resetGame = useCallback(() => {
    setGameState(createInitialState());
    setSelectedPos(null);
  }, []);

  return {
    gameState,
    selectedPos,
    legalMovesForSelected,
    allCurrentLegalMoves,
    handleCellClick,
    resetGame,
  };
}