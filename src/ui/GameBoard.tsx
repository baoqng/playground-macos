// bloom-deps: react@^18

import React from 'react';
import { GameState, Position, Move } from '../types';

export interface GameBoardProps {
  gameState: GameState;
  selectedPos: Position | null;
  legalMoves: Move[];
  onCellClick: (pos: Position) => void;
}

interface Piece {
  type: string;
  color: string;
}

const PIECE_SYMBOLS: Record<string, Record<string, string>> = {
  general: { red: '\u5E25', black: '\u5C07' },
  advisor: { red: '\u4ED5', black: '\u58EB' },
  elephant: { red: '\u76F8', black: '\u8C61' },
  horse: { red: '\u50CC', black: '\u99AC' },
  chariot: { red: '\u4FE5', black: '\u8ECA' },
  cannon: { red: '\u70AE', black: '\u7832' },
  soldier: { red: '\u5175', black: '\u5352' },
};

function getPieceSymbol(piece: Piece): string {
  const symbols = PIECE_SYMBOLS[piece.type];
  if (symbols && symbols[piece.color]) {
    return symbols[piece.color];
  }
  return piece.type;
}

function BoardCell({
  piece,
  isSelected,
  isLegalMove,
  isCheck,
  onClick,
  row,
  col,
}: {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}): JSX.Element {
  const classNames = ['board-cell'];
  if (isSelected) classNames.push('selected');
  if (isLegalMove) classNames.push('legal-move');
  if (isCheck) classNames.push('in-check');

  return (
    <div
      className={classNames.join(' ')}
      onClick={onClick}
      data-row={row}
      data-col={col}
    >
      {piece ? (
        <span className={`piece piece-${piece.color}`}>{getPieceSymbol(piece)}</span>
      ) : (
        isLegalMove ? <span className="move-dot" /> : null
      )}
    </div>
  );
}

export default function GameBoard(props: GameBoardProps): JSX.Element {
  const { gameState, selectedPos, legalMoves, onCellClick } = props;

  const cells: JSX.Element[] = [];

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = gameState.board[row][col];

      const isSelected =
        selectedPos !== null &&
        selectedPos.row === row &&
        selectedPos.col === col;

      const isLegalMove = legalMoves.some(
        (m) => m.to.row === row && m.to.col === col
      );

      const isCheck =
        gameState.isCheck &&
        piece !== null &&
        piece.type === 'general' &&
        piece.color === gameState.activeColor;

      const handleClick = () => {
        onCellClick({ row, col });
      };

      cells.push(
        <BoardCell
          key={`${row}-${col}`}
          piece={piece}
          isSelected={isSelected}
          isLegalMove={isLegalMove}
          isCheck={isCheck}
          onClick={handleClick}
          row={row}
          col={col}
        />
      );
    }
  }

  return (
    <div
      className="game-board"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)' }}
    >
      {cells}
    </div>
  );
}