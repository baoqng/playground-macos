// bloom-deps: react@^18

import React from 'react';
import { GameState, Position } from '../types';
import { pieceToSymbol } from './pieceToSymbol';

export interface XiangqiBoardProps {
  state: GameState;
  onSquareClick: (pos: Position) => void;
}

export const XiangqiBoard: React.FC<XiangqiBoardProps> = ({ state, onSquareClick }) => {
  const { board, activeColor, isCheck, selectedPosition, legalMovesForSelected } = state;

  return (
    <div className="xiangqi-board">
      {Array.from({ length: 10 }, (_, row) => (
        <div className="board-row" key={row}>
          {Array.from({ length: 9 }, (_, col) => {
            const piece = board[row][col];

            const classes: string[] = ['square'];

            if (
              selectedPosition !== null &&
              selectedPosition.row === row &&
              selectedPosition.col === col
            ) {
              classes.push('selected');
            }

            const isLegalMove = legalMovesForSelected.some(
              (pos) => pos.row === row && pos.col === col
            );
            if (isLegalMove) {
              classes.push('legal-move');
            }

            if (
              isCheck &&
              piece !== null &&
              piece.type === 'general' &&
              piece.color === activeColor
            ) {
              classes.push('in-check');
            }

            const className = classes.join(' ');

            return (
              <div
                key={col}
                className={className}
                onClick={() => onSquareClick({ row, col })}
              >
                {piece !== null && (
                  <span
                    className={`piece ${piece.color === 'red' ? 'red-piece' : 'black-piece'}`}
                  >
                    {pieceToSymbol(piece)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};