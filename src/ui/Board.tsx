// bloom-deps: react@^18

import React from 'react';
import { GameState, Position, Move } from '../types';
import { BoardCell } from './BoardCell';

export function Board(props: {
  gameState: GameState;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  onCellClick: (pos: Position) => void;
}): JSX.Element {
  const { gameState, selectedPos, legalMovesForSelected, onCellClick } = props;

  const cells: JSX.Element[] = [];

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = gameState.board[r][c];

      const isSelected =
        selectedPos !== null &&
        selectedPos.row === r &&
        selectedPos.col === c;

      const isLegalMove = legalMovesForSelected.some(
        (m) => m.to.row === r && m.to.col === c
      );

      const isCheck =
        gameState.isCheck &&
        piece !== null &&
        piece.type === 'general' &&
        piece.color === gameState.activeColor;

      cells.push(
        <BoardCell
          key={`${r}-${c}`}
          piece={piece}
          isSelected={isSelected}
          isLegalMove={isLegalMove}
          isCheck={isCheck}
          onClick={() => onCellClick({ row: r, col: c })}
          row={r}
          col={c}
        />
      );
    }
  }

  return (
    <div
      data-testid="board"
      className="board"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(9, 1fr)',
        gridTemplateRows: 'repeat(10, 1fr)',
      }}
    >
      {cells}
    </div>
  );
}