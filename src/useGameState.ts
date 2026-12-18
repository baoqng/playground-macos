// bloom-deps: react@^18

import { useState, useCallback } from 'react';
import { GameState, Position, Move, Color } from './types';
import { createInitialBoard } from './createInitialBoard';
import { getLegalMoves } from './getLegalMoves';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';
import { detectGameOver } from './detectGameOver';

export interface UseGameStateReturn {
  gameState: GameState;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  handleSquareClick: (pos: Position) => void;
  handleNewGame: () => void;
}

function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isGameOver: false,
    winner: null,
    gameOverReason: null,
  };
}

export function useGameState(): UseGameStateReturn {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMovesForSelected, setLegalMovesForSelected] = useState<Move[]>([]);

  const handleSquareClick = useCallback(
    (pos: Position): void => {
      setGameState((currentGameState) => {
        if (currentGameState.isGameOver) {
          return currentGameState;
        }

        const { board, activeColor } = currentGameState;

        setSelectedPos((currentSelectedPos) => {
          if (currentSelectedPos === null) {
            // No piece currently selected
            const piece = board[pos.row][pos.col];
            if (piece !== null && piece.color === activeColor) {
              // Select this piece
              const moves = getLegalMoves(board, pos, activeColor);
              setLegalMovesForSelected(moves);
              return pos;
            }
            // Otherwise do nothing
            return null;
          } else {
            // A piece is already selected
            // Clicked same square — deselect
            if (pos.row === currentSelectedPos.row && pos.col === currentSelectedPos.col) {
              setLegalMovesForSelected([]);
              return null;
            }

            // Clicked another friendly piece — switch selection
            const piece = board[pos.row][pos.col];
            if (piece !== null && piece.color === activeColor) {
              const moves = getLegalMoves(board, pos, activeColor);
              setLegalMovesForSelected(moves);
              return pos;
            }

            // Check if this is a legal move - need to read current legal moves
            // We'll use a flag approach via setLegalMovesForSelected
            setLegalMovesForSelected((currentLegalMoves) => {
              const matchingMove = currentLegalMoves.find(
                (m) => m.to.row === pos.row && m.to.col === pos.col
              );

              if (matchingMove !== undefined) {
                // Apply the move
                const newBoard = applyMove(board, { from: currentSelectedPos, to: pos });
                const nextColor: Color = activeColor === 'red' ? 'black' : 'red';
                const newIsCheck = isInCheck(newBoard, nextColor);
                const result = detectGameOver(newBoard, nextColor);

                setGameState({
                  board: newBoard,
                  activeColor: nextColor,
                  isCheck: newIsCheck,
                  isGameOver: result.isGameOver,
                  winner: result.winner,
                  gameOverReason: result.gameOverReason,
                });
              }

              return [];
            });

            // Deselect in all cases (valid move or invalid square)
            return null;
          }
        });

        return currentGameState;
      });
    },
    []
  );

  const handleNewGame = useCallback((): void => {
    setGameState(createInitialGameState());
    setSelectedPos(null);
    setLegalMovesForSelected([]);
  }, []);

  return {
    gameState,
    selectedPos,
    legalMovesForSelected,
    handleSquareClick,
    handleNewGame,
  };
}