// bloom-deps: react@^18

import { useState, useCallback, useRef } from 'react';
import { GameState, Position, Move } from '../types';
import { createInitialState } from '../types';
import { getLegalMoves } from '../game/getLegalMoves';
import { applyMove } from '../game/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { checkGameOver } from '../game/checkGameOver';

export function useGameState(): {
  gameState: GameState;
  selectedPos: Position | null;
  legalMoves: Move[];
  handleCellClick: (pos: Position) => void;
  resetGame: () => void;
} {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);

  // Use refs to track current selected position and legal moves synchronously
  const selectedPosRef = useRef<Position | null>(null);
  const legalMovesRef = useRef<Move[]>([]);

  const handleCellClick = useCallback((pos: Position): void => {
    setGameState((currentGameState) => {
      if (currentGameState.gameOver) {
        return currentGameState;
      }

      const board = currentGameState.board;
      const piece = board[pos.row][pos.col];
      const currentSelectedPos = selectedPosRef.current;
      const currentLegalMoves = legalMovesRef.current;

      if (currentSelectedPos === null) {
        // No piece selected yet
        if (piece === null || piece.color !== currentGameState.activeColor) {
          return currentGameState;
        }
        // Select this piece
        const moves = getLegalMoves(board, pos);
        selectedPosRef.current = pos;
        legalMovesRef.current = moves;
        setSelectedPos(pos);
        setLegalMoves(moves);
        return currentGameState;
      } else {
        // A piece is already selected
        const isSamePos =
          pos.row === currentSelectedPos.row && pos.col === currentSelectedPos.col;

        if (isSamePos) {
          // Deselect
          selectedPosRef.current = null;
          legalMovesRef.current = [];
          setSelectedPos(null);
          setLegalMoves([]);
          return currentGameState;
        }

        // Check if clicking a friendly piece
        if (piece !== null && piece.color === currentGameState.activeColor) {
          // Switch selection
          const moves = getLegalMoves(board, pos);
          selectedPosRef.current = pos;
          legalMovesRef.current = moves;
          setSelectedPos(pos);
          setLegalMoves(moves);
          return currentGameState;
        }

        // Check if the target is a legal move destination
        const matchingMove = currentLegalMoves.find(
          (m) => m.to.row === pos.row && m.to.col === pos.col
        );

        if (!matchingMove) {
          // No legal move to this square — deselect
          selectedPosRef.current = null;
          legalMovesRef.current = [];
          setSelectedPos(null);
          setLegalMoves([]);
          return currentGameState;
        }

        // Apply the move
        const newBoard = applyMove(board, matchingMove);
        const nextColor = currentGameState.activeColor === 'red' ? 'black' : 'red';
        const newIsCheck = isInCheck(newBoard, nextColor);
        const gameOverResult = checkGameOver(newBoard, nextColor);

        selectedPosRef.current = null;
        legalMovesRef.current = [];
        setSelectedPos(null);
        setLegalMoves([]);

        return {
          board: newBoard,
          activeColor: nextColor,
          isCheck: newIsCheck,
          isCheckmate: gameOverResult.isCheckmate,
          isStalemate: gameOverResult.isStalemate,
          gameOver: gameOverResult.isCheckmate || gameOverResult.isStalemate,
          gameOverMessage: gameOverResult.gameOverMessage,
        };
      }
    });
  }, []);

  const resetGame = useCallback((): void => {
    setGameState(createInitialState());
    selectedPosRef.current = null;
    legalMovesRef.current = [];
    setSelectedPos(null);
    setLegalMoves([]);
  }, []);

  return {
    gameState,
    selectedPos,
    legalMoves,
    handleCellClick,
    resetGame,
  };
}