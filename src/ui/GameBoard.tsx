// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move, PieceColor } from '../types';
import { BoardCell } from './BoardCell';

export interface GameBoardProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  activeColor: PieceColor;
  generalPositions: { red: Position | null; black: Position | null };
  onCellClick: (row: number, col: number) => void;
}

export function GameBoard(props: GameBoardProps): JSX.Element {
  const { board, selectedPos, legalMoves, isCheck, activeColor, generalPositions, onCellClick } = props;

  const activeGeneralPos = generalPositions[activeColor];

  const rows = [];
  for (let r = 0; r <= 9; r++) {
    const cells = [];
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];

      const isSelected =
        selectedPos !== null &&
        selectedPos.row === r &&
        selectedPos.col === c;

      const isLegalMoveTarget = legalMoves.some(
        (m) => m.to.row === r && m.to.col === c
      );

      const isCheckHighlight =
        isCheck &&
        activeGeneralPos !== null &&
        activeGeneralPos.row === r &&
        activeGeneralPos.col === c;

      cells.push(
        <BoardCell
          key={`${r}-${c}`}
          row={r}
          col={c}
          piece={piece}
          isSelected={isSelected}
          isLegalMoveTarget={isLegalMoveTarget}
          isCheckHighlight={isCheckHighlight}
          onClick={() => onCellClick(r, c)}
        />
      );
    }

    rows.push(
      <div key={`row-${r}`} className="board-row">
        {cells}
      </div>
    );
  }

  return (
    <div data-testid="game-board" className="game-board">
      {rows}
    </div>
  );
}