// bloom-deps:
import { useState, useCallback } from 'react';
import { GameState, Position, Move } from '../types';
import { createInitialState } from '../types';
import { getLegalMoves } from '../moves/getLegalMoves';
import { applyMove } from '../moves/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { detectGameEnd } from '../detection/detectGameEnd';

export interface UseGameStateReturn {
  state: GameState;
  selectedPos: Position | null;
  legalMoves: Move[];
  handleCellClick: (row: number, col: number) => void;
  resetGame: () => void;
}

export function useGameState(): UseGameStateReturn {
  const [state, setState] = useState<GameState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);

  const handleCellClick = useCallback((row: number, col: number): void => {
    setState(currentState => {
      if (currentState.gameOver) {
        return currentState;
      }

      const clickedPiece = currentState.board[row][col];

      if (selectedPos === null) {
        // Branch 3a: select piece of active color
        if (clickedPiece !== null && clickedPiece.color === currentState.activeColor) {
          const moves = getLegalMoves(currentState.board, { row, col });
          setSelectedPos({ row, col });
          setLegalMoves(moves);
        }
        // Branch 3b: do nothing
        return currentState;
      }

      // selectedPos is not null
      // Branch 4b: same cell deselect
      if (row === selectedPos.row && col === selectedPos.col) {
        setSelectedPos(null);
        setLegalMoves([]);
        return currentState;
      }

      // Branch 4a: re-select own piece
      if (clickedPiece !== null && clickedPiece.color === currentState.activeColor) {
        const moves = getLegalMoves(currentState.board, { row, col });
        setSelectedPos({ row, col });
        setLegalMoves(moves);
        return currentState;
      }

      // Branch 4c: legal move target
      const matchingMove = legalMoves.find(
        move => move.to.row === row && move.to.col === col
      );
      if (matchingMove !== undefined) {
        const newBoard = applyMove(currentState.board, matchingMove);
        const newActiveColor = currentState.activeColor === 'red' ? 'black' : 'red';
        const newIsCheck = isInCheck(newBoard, newActiveColor);
        const { isCheckmate, isStalemate, winner } = detectGameEnd(newBoard, newActiveColor);
        const newState: GameState = {
          board: newBoard,
          activeColor: newActiveColor,
          isCheck: newIsCheck,
          isCheckmate,
          isStalemate,
          gameOver: isCheckmate || isStalemate,
          winner,
        };
        setSelectedPos(null);
        setLegalMoves([]);
        return newState;
      }

      // Branch 4d: all remaining cases
      setSelectedPos(null);
      setLegalMoves([]);
      return currentState;
    });
  }, [selectedPos, legalMoves]);

  const resetGame = useCallback((): void => {
    setState(createInitialState());
    setSelectedPos(null);
    setLegalMoves([]);
  }, []);

  return {
    state,
    selectedPos,
    legalMoves,
    handleCellClick,
    resetGame,
  };
}