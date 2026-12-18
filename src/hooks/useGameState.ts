// bloom-deps: react@^18

import { useState } from 'react';
import { BoardState, Position } from '../types';
import { createInitialState } from '../types';
import { getLegalMoves } from '../moves/legalMoves';
import { applyMove } from '../moves/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { detectGameEnd } from '../detection/detectGameEnd';

export function useGameState(): {
  state: BoardState;
  selectedPos: Position | null;
  legalMoveTargets: Position[];
  handleCellClick: (pos: Position) => void;
  resetGame: () => void;
} {
  const [state, setState] = useState<BoardState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMoveTargets, setLegalMoveTargets] = useState<Position[]>([]);

  function handleCellClick(pos: Position): void {
    if (state.gameOver) {
      return;
    }

    const board = state.board;

    if (selectedPos === null) {
      const piece = board[pos.row][pos.col];
      if (piece !== null && piece.color === state.activeColor) {
        const moves = getLegalMoves(board, pos);
        const targets = moves.map((m) => m.to);
        setSelectedPos(pos);
        setLegalMoveTargets(targets);
      }
      return;
    }

    // selectedPos is not null
    if (pos.row === selectedPos.row && pos.col === selectedPos.col) {
      setSelectedPos(null);
      setLegalMoveTargets([]);
      return;
    }

    const isLegalTarget = legalMoveTargets.some(
      (t) => t.row === pos.row && t.col === pos.col
    );

    if (isLegalTarget) {
      const newBoard = applyMove(state.board, { from: selectedPos, to: pos });
      const newActiveColor = state.activeColor === 'red' ? 'black' : 'red';
      const redInCheck = isInCheck(newBoard, 'red');
      const blackInCheck = isInCheck(newBoard, 'black');
      const { gameOver, result } = detectGameEnd(newBoard, newActiveColor);

      setState({
        board: newBoard,
        activeColor: newActiveColor,
        gameOver,
        gameResult: result,
        redInCheck,
        blackInCheck,
      });
      setSelectedPos(null);
      setLegalMoveTargets([]);
      return;
    }

    const piece = board[pos.row][pos.col];
    if (piece !== null && piece.color === state.activeColor) {
      const moves = getLegalMoves(board, pos);
      const targets = moves.map((m) => m.to);
      setSelectedPos(pos);
      setLegalMoveTargets(targets);
      return;
    }

    setSelectedPos(null);
    setLegalMoveTargets([]);
  }

  function resetGame(): void {
    setState(createInitialState());
    setSelectedPos(null);
    setLegalMoveTargets([]);
  }

  return {
    state,
    selectedPos,
    legalMoveTargets,
    handleCellClick,
    resetGame,
  };
}