// bloom-deps: react@^18

import { useState, useCallback, useRef } from 'react';
import { GameState, Position, Move } from './types';
import { createInitialGameState } from './createInitialGameState';
import { getLegalMoves } from './getLegalMoves';
import { applyMove } from './applyMove';
import { computeGameStatus } from './computeGameStatus';

export interface GameController {
  gameState: GameState;
  selectedPos: Position | null;
  legalTargets: Position[];
  handleCellClick: (pos: Position) => void;
  handleNewGame: () => void;
}

export function useGameController(): GameController {
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalTargets, setLegalTargets] = useState<Position[]>([]);

  const selectedPosRef = useRef<Position | null>(null);
  const legalTargetsRef = useRef<Position[]>([]);
  const gameStateRef = useRef<GameState>(gameState);

  const handleCellClick = useCallback((pos: Position) => {
    const currentGameState = gameStateRef.current;
    if (currentGameState.gameOver) {
      return;
    }

    const currentSelectedPos = selectedPosRef.current;
    const currentLegalTargets = legalTargetsRef.current;

    if (currentSelectedPos === null) {
      // No piece selected yet
      const piece = currentGameState.board[pos.row][pos.col];
      if (piece === null || piece.color !== currentGameState.activeColor) {
        return;
      }
      const moves = getLegalMoves(currentGameState.board, pos);
      const targets: Position[] = moves.map((m) => m.to);
      selectedPosRef.current = pos;
      legalTargetsRef.current = targets;
      setSelectedPos(pos);
      setLegalTargets(targets);
    } else {
      // A piece is already selected
      const isLegal = currentLegalTargets.some(
        (t) => t.row === pos.row && t.col === pos.col
      );

      if (isLegal) {
        // Execute the move
        const newBoard = applyMove(currentGameState.board, { from: currentSelectedPos, to: pos });
        const nextActiveColor = currentGameState.activeColor === 'red' ? 'black' : 'red';
        const status = computeGameStatus(newBoard, nextActiveColor);
        const newState: GameState = {
          board: newBoard,
          activeColor: nextActiveColor,
          isCheck: status.isCheck,
          checkedGeneralPos: status.checkedGeneralPos,
          isCheckmate: status.isCheckmate,
          isStalemate: status.isStalemate,
          gameOver: status.gameOver,
          winner: status.winner,
        };
        gameStateRef.current = newState;
        selectedPosRef.current = null;
        legalTargetsRef.current = [];
        setGameState(newState);
        setSelectedPos(null);
        setLegalTargets([]);
      } else {
        // Not a legal target
        const piece = currentGameState.board[pos.row][pos.col];
        if (piece !== null && piece.color === currentGameState.activeColor) {
          // Reselect
          const newMoves = getLegalMoves(currentGameState.board, pos);
          const newTargets: Position[] = newMoves.map((m) => m.to);
          selectedPosRef.current = pos;
          legalTargetsRef.current = newTargets;
          setSelectedPos(pos);
          setLegalTargets(newTargets);
        } else {
          // Clear selection
          selectedPosRef.current = null;
          legalTargetsRef.current = [];
          setSelectedPos(null);
          setLegalTargets([]);
        }
      }
    }
  }, []);

  const handleNewGame = useCallback(() => {
    const initial = createInitialGameState();
    gameStateRef.current = initial;
    selectedPosRef.current = null;
    legalTargetsRef.current = [];
    setGameState(initial);
    setSelectedPos(null);
    setLegalTargets([]);
  }, []);

  return {
    gameState,
    selectedPos,
    legalTargets,
    handleCellClick,
    handleNewGame,
  };
}