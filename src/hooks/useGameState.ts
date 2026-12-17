// bloom-deps: react@^18

import { useState, useCallback, useRef } from 'react';
import { GameState, Position, Move } from '../types';
import { createInitialState } from '../types';
import { getLegalMoves } from '../moves/legalMoves';
import { applyMove } from '../moves/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { checkGameOver } from '../detection/checkGameOver';

export interface UseGameStateReturn {
  gameState: GameState;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  handleCellClick: (pos: Position) => void;
  handleNewGame: () => void;
}

export function useGameState(): UseGameStateReturn {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMovesForSelected, setLegalMovesForSelected] = useState<Move[]>([]);

  const selectedPosRef = useRef<Position | null>(null);
  const legalMovesRef = useRef<Move[]>([]);

  const handleCellClick = useCallback((pos: Position) => {
    setGameState((currentGameState) => {
      if (currentGameState.gameOver) {
        return currentGameState;
      }

      const board = currentGameState.board;
      const activeColor = currentGameState.activeColor;

      const currentSelectedPos = selectedPosRef.current;
      const currentLegalMoves = legalMovesRef.current;

      if (currentSelectedPos === null) {
        // No piece selected yet
        const piece = board[pos.row][pos.col];
        if (piece !== null && piece.color === activeColor) {
          const moves = getLegalMoves(board, pos);
          selectedPosRef.current = pos;
          legalMovesRef.current = moves;
          setSelectedPos(pos);
          setLegalMovesForSelected(moves);
        }
        return currentGameState;
      } else {
        // A piece is already selected
        const matchingMove = currentLegalMoves.find(
          (move) => move.to.row === pos.row && move.to.col === pos.col
        );

        if (matchingMove) {
          const newBoard = applyMove(board, { from: currentSelectedPos, to: pos });
          const nextColor = activeColor === 'red' ? 'black' : 'red';
          const inCheck = isInCheck(newBoard, nextColor) ? nextColor : null;
          const result = checkGameOver(newBoard, nextColor);

          selectedPosRef.current = null;
          legalMovesRef.current = [];
          setSelectedPos(null);
          setLegalMovesForSelected([]);

          return {
            board: newBoard,
            activeColor: nextColor,
            gameOver: result.gameOver,
            gameOverMessage: result.message,
            inCheck,
          };
        } else {
          const piece = board[pos.row][pos.col];
          if (piece !== null && piece.color === activeColor) {
            const moves = getLegalMoves(board, pos);
            selectedPosRef.current = pos;
            legalMovesRef.current = moves;
            setSelectedPos(pos);
            setLegalMovesForSelected(moves);
          } else {
            selectedPosRef.current = null;
            legalMovesRef.current = [];
            setSelectedPos(null);
            setLegalMovesForSelected([]);
          }
          return currentGameState;
        }
      }
    });
  }, []);

  const handleNewGame = useCallback(() => {
    setGameState(createInitialState());
    selectedPosRef.current = null;
    legalMovesRef.current = [];
    setSelectedPos(null);
    setLegalMovesForSelected([]);
  }, []);

  return {
    gameState,
    selectedPos,
    legalMovesForSelected,
    handleCellClick,
    handleNewGame,
  };
}