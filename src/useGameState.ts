// bloom-deps:
import { useState, useCallback } from 'react';
import { Board, Color, Position, Move } from './types';
import { createInitialBoard } from './createInitialBoard';
import { getLegalMoves } from './moves/legalMoves';
import { applyMove } from './applyMove';

export interface UseGameStateReturn {
  board: Board;
  activeColor: Color;
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
  handleSquareClick: (pos: Position) => void;
  handleNewGame: () => void;
}

interface GameStateSlice {
  board: Board;
  activeColor: Color;
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

const ROWS = 10;
const COLS = 9;

function getOpponent(color: Color): Color {
  return color === 'red' ? 'black' : 'red';
}

function computeGameStatus(
  newBoard: Board,
  nextColor: Color,
  prevColor: Color
): {
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
} {
  // Determine if nextColor has any legal moves
  let hasLegalMoves = false;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const piece = newBoard[row][col];
      if (piece !== null && piece.color === nextColor) {
        const moves = getLegalMoves(newBoard, { row, col }, nextColor);
        if (moves.length > 0) {
          hasLegalMoves = true;
          break;
        }
      }
    }
    if (hasLegalMoves) break;
  }

  // Find nextColor's general position by scanning
  let generalPos: Position | null = null;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const piece = newBoard[row][col];
      if (piece !== null && piece.type === 'general' && piece.color === nextColor) {
        generalPos = { row, col };
        break;
      }
    }
    if (generalPos !== null) break;
  }

  // Detect check by scanning opponent pieces and their legal moves
  let isCheck = false;
  if (generalPos !== null) {
    const opponentColor = getOpponent(nextColor);
    outer: for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const piece = newBoard[row][col];
        if (piece !== null && piece.color === opponentColor) {
          const opponentMoves = getLegalMoves(newBoard, { row, col }, opponentColor);
          for (const move of opponentMoves) {
            if (move.to.row === generalPos!.row && move.to.col === generalPos!.col) {
              isCheck = true;
              break outer;
            }
          }
        }
      }
    }
  }

  if (!hasLegalMoves && isCheck) {
    return {
      isCheck: true,
      isCheckmate: true,
      isStalemate: false,
      gameOver: true,
      winner: prevColor,
    };
  } else if (!hasLegalMoves && !isCheck) {
    return {
      isCheck: false,
      isCheckmate: false,
      isStalemate: true,
      gameOver: true,
      winner: null,
    };
  } else {
    return {
      isCheck,
      isCheckmate: false,
      isStalemate: false,
      gameOver: false,
      winner: null,
    };
  }
}

const getInitialState = (): GameStateSlice => ({
  board: createInitialBoard(),
  activeColor: 'red',
  selectedPos: null,
  legalMoves: [],
  isCheck: false,
  isCheckmate: false,
  isStalemate: false,
  gameOver: false,
  winner: null,
});

export function useGameState(): UseGameStateReturn {
  const [state, setState] = useState<GameStateSlice>(getInitialState);

  const handleSquareClick = useCallback((pos: Position) => {
    setState((prev) => {
      // (a) If gameOver, do nothing
      if (prev.gameOver) {
        return prev;
      }

      const { board, activeColor, selectedPos, legalMoves } = prev;
      const clickedPiece = board[pos.row][pos.col];

      // (b) No piece selected
      if (selectedPos === null) {
        if (clickedPiece !== null && clickedPiece.color === activeColor) {
          const newLegalMoves = getLegalMoves(board, pos, activeColor);
          return {
            ...prev,
            selectedPos: pos,
            legalMoves: newLegalMoves,
          };
        } else {
          return prev;
        }
      }

      // (c) A piece is already selected
      // Check if clicked position is a legal move destination
      const isLegalMove = legalMoves.some(
        (m) => m.to.row === pos.row && m.to.col === pos.col
      );

      if (isLegalMove) {
        // Execute the move
        const moveToApply = legalMoves.find(
          (m) => m.to.row === pos.row && m.to.col === pos.col
        )!;
        const newBoard = applyMove(board, moveToApply);
        const prevColor = activeColor;
        const nextColor = getOpponent(activeColor);

        const status = computeGameStatus(newBoard, nextColor, prevColor);

        return {
          board: newBoard,
          activeColor: nextColor,
          selectedPos: null,
          legalMoves: [],
          isCheck: status.isCheck,
          isCheckmate: status.isCheckmate,
          isStalemate: status.isStalemate,
          gameOver: status.gameOver,
          winner: status.winner,
        };
      }

      // Check if clicked same position as selectedPos -> deselect
      if (pos.row === selectedPos.row && pos.col === selectedPos.col) {
        return {
          ...prev,
          selectedPos: null,
          legalMoves: [],
        };
      }

      // Check if clicked a different piece of activeColor -> re-select atomically
      if (clickedPiece !== null && clickedPiece.color === activeColor) {
        const newLegalMoves = getLegalMoves(board, pos, activeColor);
        return {
          ...prev,
          selectedPos: pos,
          legalMoves: newLegalMoves,
        };
      }

      // Otherwise (not legal move, not own piece, not same as selectedPos) -> deselect
      return {
        ...prev,
        selectedPos: null,
        legalMoves: [],
      };
    });
  }, []);

  const handleNewGame = useCallback(() => {
    setState(getInitialState());
  }, []);

  return {
    board: state.board,
    activeColor: state.activeColor,
    selectedPos: state.selectedPos,
    legalMoves: state.legalMoves,
    isCheck: state.isCheck,
    isCheckmate: state.isCheckmate,
    isStalemate: state.isStalemate,
    gameOver: state.gameOver,
    winner: state.winner,
    handleSquareClick,
    handleNewGame,
  };
}