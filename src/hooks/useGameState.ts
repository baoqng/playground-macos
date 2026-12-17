import { useState, useCallback } from 'react';
import { BoardGrid, Color, Position } from '../types';
import { createInitialBoard } from '../types';
import { getLegalMoves } from '../moves/legalMoves';
import { applyMove } from '../moves/applyMove';
import { computeGameStatus } from '../detection/gameStatus';
import { findGeneral } from '../detection/findGeneral';

export interface UseGameStateReturn {
  board: BoardGrid;
  activeColor: Color;
  selectedPos: Position | null;
  legalMoveTargets: Position[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
  generalInCheckPos: Position | null;
  handleCellClick: (pos: Position) => void;
  handleNewGame: () => void;
}

interface GameStateInternal {
  board: BoardGrid;
  activeColor: Color;
  selectedPos: Position | null;
  legalMoveTargets: Position[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
  generalInCheckPos: Position | null;
}

function createInitialState(): GameStateInternal {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    selectedPos: null,
    legalMoveTargets: [],
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
    generalInCheckPos: null,
  };
}

function normalizePosition(pos: any): Position {
  if (pos && typeof pos.row === 'number' && typeof pos.col === 'number') {
    return pos;
  }
  // Handle array-like positions [row, col]
  if (Array.isArray(pos) && pos.length >= 2) {
    return { row: pos[0], col: pos[1] };
  }
  // Handle objects with different property names
  if (pos && typeof pos === 'object') {
    const row = pos.row ?? pos.r ?? pos.y ?? pos[0];
    const col = pos.col ?? pos.c ?? pos.x ?? pos[1];
    if (typeof row === 'number' && typeof col === 'number') {
      return { row, col };
    }
  }
  return pos;
}

function normalizeMoves(moves: any[]): Position[] {
  if (!Array.isArray(moves)) return [];
  return moves.map((m) => {
    if (m && typeof m === 'object' && 'to' in m) {
      return normalizePosition(m.to);
    }
    return normalizePosition(m);
  }).filter(
    (p) => p && typeof p.row === 'number' && typeof p.col === 'number'
  );
}

export function useGameState(): UseGameStateReturn {
  const [state, setState] = useState<GameStateInternal>(createInitialState);

  const handleCellClick = useCallback((pos: Position) => {
    setState((prev) => {
      if (prev.gameOver) {
        return prev;
      }

      const { board, activeColor, selectedPos, legalMoveTargets } = prev;

      if (selectedPos === null) {
        const piece = board[pos.row][pos.col];
        if (piece !== null && piece.color === activeColor) {
          let moves: Position[] = [];
          try {
            const rawMoves = getLegalMoves(board, pos, activeColor);
            moves = normalizeMoves(rawMoves);
          } catch (err) {
            console.error('Error getting legal moves:', err);
            moves = [];
          }
          return {
            ...prev,
            selectedPos: pos,
            legalMoveTargets: moves,
          };
        }
        return prev;
      }

      // selectedPos is not null
      // Check if clicking the already-selected piece
      if (pos.row === selectedPos.row && pos.col === selectedPos.col) {
        return {
          ...prev,
          selectedPos: null,
          legalMoveTargets: [],
        };
      }

      // Check if the clicked cell is in legalMoveTargets
      const isLegalTarget = legalMoveTargets.some(
        (target) => target.row === pos.row && target.col === pos.col
      );

      if (isLegalTarget) {
        let newBoard: BoardGrid;
        try {
          newBoard = applyMove(board, { from: selectedPos, to: pos });
        } catch (err) {
          console.error('Error applying move:', err);
          return prev;
        }

        const nextColor: Color = activeColor === 'red' ? 'black' : 'red';

        let status: { isCheck: boolean; isCheckmate: boolean; isStalemate: boolean; gameOver: boolean; winner: Color | null };
        try {
          status = computeGameStatus(newBoard, nextColor);
        } catch (err) {
          console.error('Error computing game status:', err);
          status = { isCheck: false, isCheckmate: false, isStalemate: false, gameOver: false, winner: null };
        }

        let generalInCheckPos: Position | null = null;
        if (status.isCheckmate) {
          try {
            generalInCheckPos = findGeneral(newBoard, nextColor);
          } catch (err) {
            console.error('Error finding general for checkmate:', err);
            generalInCheckPos = null;
          }
        } else if (status.isCheck) {
          try {
            generalInCheckPos = findGeneral(newBoard, nextColor);
          } catch (err) {
            console.error('Error finding general for check:', err);
            generalInCheckPos = null;
          }
        }

        return {
          board: newBoard,
          activeColor: nextColor,
          selectedPos: null,
          legalMoveTargets: [],
          isCheck: status.isCheck,
          isCheckmate: status.isCheckmate,
          isStalemate: status.isStalemate,
          gameOver: status.gameOver,
          winner: status.winner,
          generalInCheckPos,
        };
      }

      // Check if the clicked cell has a friendly piece (switch selection)
      const piece = board[pos.row][pos.col];
      if (piece !== null && piece.color === activeColor) {
        let moves: Position[] = [];
        try {
          const rawMoves = getLegalMoves(board, pos, activeColor);
          moves = normalizeMoves(rawMoves);
        } catch (err) {
          console.error('Error getting legal moves for switch selection:', err);
          moves = [];
        }
        return {
          ...prev,
          selectedPos: pos,
          legalMoveTargets: moves,
        };
      }

      // Not a legal move target, not a friendly piece — do nothing
      return prev;
    });
  }, []);

  const handleNewGame = useCallback(() => {
    setState(createInitialState());
  }, []);

  return {
    board: state.board,
    activeColor: state.activeColor,
    selectedPos: state.selectedPos,
    legalMoveTargets: state.legalMoveTargets,
    isCheck: state.isCheck,
    isCheckmate: state.isCheckmate,
    isStalemate: state.isStalemate,
    gameOver: state.gameOver,
    winner: state.winner,
    generalInCheckPos: state.generalInCheckPos,
    handleCellClick,
    handleNewGame,
  };
}