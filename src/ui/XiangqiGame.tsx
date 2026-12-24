// bloom-deps: react@^18

import React, { useState } from 'react';
import { GameState, Position, Move } from '../types';
import { createInitialGameState } from '../types';
import * as legalMoves from '../moves/legalMoves';
import * as gameStatus from '../detection/gameStatus';
import { applyMove } from '../moves/applyMove';
import { getPieceSymbol } from './pieceSymbol';

export const XiangqiGame: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [legalMovesForSelected, setLegalMovesForSelected] = useState<Move[]>([]);

  function handleCellClick(clickedPos: Position): void {
    if (gameState.status !== 'playing') {
      return;
    }

    const { board, activeColor } = gameState;
    const clickedPiece = board[clickedPos.row][clickedPos.col];

    if (selectedPos === null) {
      // No piece selected
      if (clickedPiece !== null && clickedPiece.color === activeColor) {
        // Select this piece
        const moves = legalMoves.getLegalMoves(board, clickedPos, activeColor);
        setSelectedPos({ row: clickedPos.row, col: clickedPos.col });
        setLegalMovesForSelected(moves);
      }
      // Otherwise do nothing
    } else {
      // A piece is currently selected
      
      // Branch (1): clicked same cell as selected -> deselect
      if (clickedPos.row === selectedPos.row && clickedPos.col === selectedPos.col) {
        setSelectedPos(null);
        setLegalMovesForSelected([]);
        return;
      }

      // Branch (2): clicked a piece of activeColor (not the selected cell) -> switch selection
      if (clickedPiece !== null && clickedPiece.color === activeColor) {
        const moves = legalMoves.getLegalMoves(board, clickedPos, activeColor);
        setSelectedPos({ row: clickedPos.row, col: clickedPos.col });
        setLegalMovesForSelected(moves);
        return;
      }

      // Branch (3): clicked a legal move target -> execute the move
      const matchingMove = legalMovesForSelected.find(
        (m) => m.to.row === clickedPos.row && m.to.col === clickedPos.col
      );
      if (matchingMove !== undefined) {
        const newBoard = applyMove(board, matchingMove);
        const newActiveColor = activeColor === 'red' ? 'black' : 'red';
        const newStatus = gameStatus.getGameStatus(newBoard, newActiveColor);
        setGameState({
          board: newBoard,
          activeColor: newActiveColor,
          status: newStatus,
        });
        setSelectedPos(null);
        setLegalMovesForSelected([]);
        return;
      }

      // Branch (4): otherwise -> deselect
      setSelectedPos(null);
      setLegalMovesForSelected([]);
    }
  }

  function getStatusText(): string {
    if (gameState.status === 'playing') {
      return gameState.activeColor === 'red' ? "Red's turn" : "Black's turn";
    } else if (gameState.status === 'checkmate_red_wins') {
      return 'Red wins';
    } else if (gameState.status === 'checkmate_black_wins') {
      return 'Black wins';
    }
    return '';
  }

  const legalMoveTargets = new Set<string>(
    legalMovesForSelected.map((m) => `${m.to.row}-${m.to.col}`)
  );

  return (
    <div>
      <div data-testid="game-status">{getStatusText()}</div>
      <div>
        {Array.from({ length: 10 }, (_, row) => (
          <div key={row} style={{ display: 'flex' }}>
            {Array.from({ length: 9 }, (_, col) => {
              const piece = gameState.board[row][col];
              const isSelected =
                selectedPos !== null &&
                selectedPos.row === row &&
                selectedPos.col === col;
              const isLegalMove = legalMoveTargets.has(`${row}-${col}`);

              let cellClassName = '';
              if (isSelected) {
                cellClassName += ' selected';
              }
              if (isLegalMove) {
                cellClassName += ' legal-move';
              }

              return (
                <button
                  key={col}
                  data-testid={`cell-${row}-${col}`}
                  className={cellClassName.trim()}
                  onClick={() => handleCellClick({ row, col })}
                >
                  {piece !== null && (
                    <span className={piece.color === 'red' ? 'red' : 'black'}>
                      {getPieceSymbol(piece)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default XiangqiGame;