// bloom-deps: react@^18

import { useState, useCallback } from 'react';
import { GameState, Position } from './types';
import { createInitialState } from './createInitialState';
import { getAllLegalMoves } from './getAllLegalMoves';
import { applyMove } from './applyMove';
import { getGameStatus } from './getGameStatus';
import { findGeneral } from './findGeneral';

export interface UseGameStateReturn {
  gameState: GameState;
  selectedPos: Position | null;
  legalTargets: Position[];
  checkPos: Position | null;
  handleCellClick: (pos: Position) => void;
  handleNewGame: () => void;
}

export function useGameState(): UseGameStateReturn {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalTargets, setLegalTargets] = useState<Position[]>([]);
  const [checkPos, setCheckPos] = useState<Position | null>(null);

  const handleCellClick = useCallback((pos: Position) => {
    setGameState(currentGameState => {
      if (currentGameState.status !== 'playing') {
        return currentGameState;
      }

      setSelectedPos(currentSelectedPos => {
        const board = currentGameState.board;
        const activeColor = currentGameState.activeColor;

        if (currentSelectedPos === null) {
          // No piece selected yet
          const piece = board[pos.row][pos.col];
          if (piece === null || piece.color !== activeColor) {
            // Do nothing
            return null;
          }
          // Select this piece
          const allMoves = getAllLegalMoves(board, activeColor);
          const targets = allMoves
            .filter(m => m.from.row === pos.row && m.from.col === pos.col)
            .map(m => m.to);

          setLegalTargets(targets);
          return pos;
        } else {
          // A piece is already selected
          const isSamePos = currentSelectedPos.row === pos.row && currentSelectedPos.col === pos.col;

          if (isSamePos) {
            // Deselect
            setLegalTargets([]);
            return null;
          }

          // We need to check legalTargets, but we can't reliably read them
          // from inside a nested updater. Instead, recompute.
          const allMoves = getAllLegalMoves(board, activeColor);
          const currentTargets = allMoves
            .filter(m => m.from.row === currentSelectedPos.row && m.from.col === currentSelectedPos.col)
            .map(m => m.to);

          const isLegalTarget = currentTargets.some(
            t => t.row === pos.row && t.col === pos.col
          );

          if (isLegalTarget) {
            // Execute the move
            const newBoard = applyMove(board, { from: currentSelectedPos, to: pos });
            const nextColor = activeColor === 'red' ? 'black' : 'red';
            const { status, isInCheck } = getGameStatus(newBoard, nextColor);

            const newGameState: GameState = {
              board: newBoard,
              activeColor: nextColor,
              status,
              isInCheck,
            };

            const newCheckPos = isInCheck ? findGeneral(newBoard, nextColor) : null;

            setGameState(newGameState);
            setCheckPos(newCheckPos);
            setLegalTargets([]);
            return null;
          }

          // Not a legal target — check if it's a friendly piece to re-select
          const piece = board[pos.row][pos.col];
          if (piece !== null && piece.color === activeColor) {
            // Re-select this friendly piece
            const targets = allMoves
              .filter(m => m.from.row === pos.row && m.from.col === pos.col)
              .map(m => m.to);

            setLegalTargets(targets);
            return pos;
          }

          // Otherwise deselect
          setLegalTargets([]);
          return null;
        }
      });

      return currentGameState;
    });
  }, []);

  const handleNewGame = useCallback(() => {
    setGameState(createInitialState());
    setSelectedPos(null);
    setLegalTargets([]);
    setCheckPos(null);
  }, []);

  return {
    gameState,
    selectedPos,
    legalTargets,
    checkPos,
    handleCellClick,
    handleNewGame,
  };
}