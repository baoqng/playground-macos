// bloom-deps:
import { useState, useCallback } from 'react';
import { Board, Color, Position, Move } from '../types';
import { createInitialBoard } from '../types';
import { getLegalMoves } from '../moves/getLegalMoves';
import { applyMove } from '../moves/applyMove';
import { checkGameOver } from '../detection/checkGameOver';

export interface UseGameStateReturn {
  board: Board;
  activeColor: Color;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
  handleCellClick: (row: number, col: number) => void;
  resetGame: () => void;
}

interface GameStateInternal {
  board: Board;
  activeColor: Color;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

function createInitialState(): GameStateInternal {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    selectedPos: null,
    legalMovesForSelected: [],
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}

export function useGameState(): UseGameStateReturn {
  const [state, setState] = useState<GameStateInternal>(createInitialState);

  const handleCellClick = useCallback((row: number, col: number) => {
    setState((prev) => {
      // Step 1: If gameOver, do nothing
      if (prev.gameOver) {
        return prev;
      }

      // Step 2 vs Step 3: strict if-else based on selectedPos at start of invocation
      if (prev.selectedPos === null) {
        // Step 2: selectedPos is null
        const piece = prev.board[row][col];
        if (piece !== null && piece.color === prev.activeColor) {
          // Step 2a: select the piece
          const newLegalMoves = getLegalMoves(prev.board, { row, col });
          return {
            ...prev,
            selectedPos: { row, col },
            legalMovesForSelected: newLegalMoves,
          };
        } else {
          // Step 2b: do nothing
          return prev;
        }
      } else {
        // Step 3: selectedPos is not null — strict if-else-if chain: 3a, 3b, 3c, 3d
        const { selectedPos, legalMovesForSelected, board, activeColor } = prev;

        // Step 3a: clicked same cell as selectedPos — deselect
        if (row === selectedPos.row && col === selectedPos.col) {
          return {
            ...prev,
            selectedPos: null,
            legalMovesForSelected: [],
          };
        }

        // Step 3b: clicked another own-color piece (not selectedPos) — switch selection
        const clickedPiece = board[row][col];
        if (
          clickedPiece !== null &&
          clickedPiece.color === activeColor &&
          (row !== selectedPos.row || col !== selectedPos.col)
        ) {
          const newLegalMoves = getLegalMoves(board, { row, col });
          return {
            ...prev,
            selectedPos: { row, col },
            legalMovesForSelected: newLegalMoves,
          };
        }

        // Step 3c: clicked a legal move destination
        const matchingMove = legalMovesForSelected.find(
          (m) => m.to.row === row && m.to.col === col
        );
        if (matchingMove !== undefined) {
          // Step 3c-i: apply the move
          const newBoard = applyMove(board, matchingMove);

          // Step 3c-ii: capture movingColor, compute nextColor
          const movingColor: Color = activeColor;
          const nextColor: Color = movingColor === 'red' ? 'black' : 'red';

          // Step 3c-iii: check game over for nextColor
          const {
            isCheckmate: nextIsCheckmate,
            isStalemate: nextIsStalemate,
            isCheck: nextIsCheck,
          } = checkGameOver(newBoard, nextColor);

          // Step 3c-iv: compute winner
          const nextWinner: Color | null = nextIsCheckmate ? movingColor : null;

          // Step 3c-v: single atomic batch update
          return {
            board: newBoard,
            activeColor: nextColor,
            selectedPos: null,
            legalMovesForSelected: [],
            isCheck: nextIsCheck,
            isCheckmate: nextIsCheckmate,
            isStalemate: nextIsStalemate,
            gameOver: nextIsCheckmate || nextIsStalemate,
            winner: nextWinner,
          };
        }

        // Step 3d: fallthrough — deselect
        return {
          ...prev,
          selectedPos: null,
          legalMovesForSelected: [],
        };
      }
    });
  }, []);

  const resetGame = useCallback(() => {
    setState(createInitialState());
  }, []);

  return {
    board: state.board,
    activeColor: state.activeColor,
    selectedPos: state.selectedPos,
    legalMovesForSelected: state.legalMovesForSelected,
    isCheck: state.isCheck,
    isCheckmate: state.isCheckmate,
    isStalemate: state.isStalemate,
    gameOver: state.gameOver,
    winner: state.winner,
    handleCellClick,
    resetGame,
  };
}