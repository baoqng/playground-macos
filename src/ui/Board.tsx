// bloom-deps: react@^18

import React from 'react';
import { GameState } from '../types';
import { BoardCell } from './BoardCell';

export interface BoardProps {
  state: GameState;
  onCellClick: (row: number, col: number) => void;
}

export const Board: React.FC<BoardProps> = ({ state, onCellClick }) => {
  const rows = [];

  for (let row = 0; row < 10; row++) {
    const cells = [];

    for (let col = 0; col < 9; col++) {
      const piece = state.board[row][col];

      const isSelected =
        state.selectedPos !== null &&
        state.selectedPos.row === row &&
        state.selectedPos.col === col;

      const isLegalTarget =
        state.selectedPos !== null
          ? state.legalMoves.some(
              m =>
                m.from.row === state.selectedPos!.row &&
                m.from.col === state.selectedPos!.col &&
                m.to.row === row &&
                m.to.col === col
            )
          : false;

      const isCheckIndicator =
        state.isCheck &&
        piece !== null &&
        piece.type === 'general' &&
        piece.color === state.activeColor;

      cells.push(
        <BoardCell
          key={col}
          row={row}
          col={col}
          piece={piece}
          isSelected={isSelected}
          isLegalTarget={isLegalTarget}
          isCheckIndicator={isCheckIndicator}
          onClick={() => onCellClick(row, col)}
        />
      );
    }

    rows.push(
      <div key={row} className="board-row">
        {cells}
      </div>
    );
  }

  return (
    <div data-testid="board" className="board">
      {rows}
    </div>
  );
};