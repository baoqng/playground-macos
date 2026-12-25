// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move } from '../types';

export interface BoardRendererProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  onSquareClick: (pos: Position) => void;
  lastMove: Move | null;
}

const RED_CHARS: Record<string, string> = {
  general: '帥',
  advisor: '仕',
  elephant: '相',
  horse: '馬',
  chariot: '車',
  cannon: '炮',
  soldier: '兵',
};

const BLACK_CHARS: Record<string, string> = {
  general: '將',
  advisor: '士',
  elephant: '象',
  horse: '馬',
  chariot: '車',
  cannon: '砲',
  soldier: '卒',
};

export const BoardRenderer: React.FC<BoardRendererProps> = ({
  board,
  selectedPos,
  legalMoves,
  onSquareClick,
  lastMove,
}) => {
  const CELL_SIZE = 60;
  const PADDING = 40;
  const COLS = 9;
  const ROWS = 10;

  const boardWidth = (COLS - 1) * CELL_SIZE;
  const boardHeight = (ROWS - 1) * CELL_SIZE;
  const svgWidth = boardWidth + PADDING * 2;
  const svgHeight = boardHeight + PADDING * 2;

  const toVisualRow = (boardRow: number) => 9 - boardRow;

  const toX = (col: number) => PADDING + col * CELL_SIZE;
  const toY = (boardRow: number) => PADDING + toVisualRow(boardRow) * CELL_SIZE;

  const legalMoveSet = new Set(legalMoves.map((m) => `${m.to.row}-${m.to.col}`));

  const isLastMoveFrom =
    lastMove !== null
      ? (row: number, col: number) =>
          lastMove.from.row === row && lastMove.from.col === col
      : () => false;

  const isLastMoveTo =
    lastMove !== null
      ? (row: number, col: number) =>
          lastMove.to.row === row && lastMove.to.col === col
      : () => false;

  // Palace diagonal endpoints (board coordinates → pixel coords)
  // Red palace: [0][3]-[2][5] and [0][5]-[2][3]
  const redDiag1 = {
    x1: toX(3), y1: toY(0),
    x2: toX(5), y2: toY(2),
  };
  const redDiag2 = {
    x1: toX(5), y1: toY(0),
    x2: toX(3), y2: toY(2),
  };
  // Black palace: [7][3]-[9][5] and [7][5]-[9][3]
  const blackDiag1 = {
    x1: toX(3), y1: toY(7),
    x2: toX(5), y2: toY(9),
  };
  const blackDiag2 = {
    x1: toX(5), y1: toY(7),
    x2: toX(3), y2: toY(9),
  };

  // River is between board row 4 and row 5
  // Visual row for board row 4 is 9-4=5, for board row 5 is 9-5=4
  // So visually the river is between visual row 4 (board row 5) and visual row 5 (board row 4)
  const riverTopY = toY(5); // visual top of river = toY(boardRow=5) = PADDING + 4*CELL_SIZE
  const riverBottomY = toY(4); // visual bottom of river = toY(boardRow=4) = PADDING + 5*CELL_SIZE

  const riverMidX = PADDING + boardWidth / 2;

  return (
    <div
      className="xiangqi-board"
      data-testid="xiangqi-board"
      style={{ position: 'relative', display: 'inline-block' }}
    >
      <svg
        width={svgWidth}
        height={svgHeight}
        style={{ display: 'block' }}
      >
        {/* Board background */}
        <rect
          x={PADDING}
          y={PADDING}
          width={boardWidth}
          height={boardHeight}
          fill="#f0c060"
          stroke="none"
        />

        {/* River area */}
        <rect
          x={PADDING}
          y={riverTopY}
          width={boardWidth}
          height={riverBottomY - riverTopY}
          fill="#a8d8f0"
          opacity={0.4}
        />

        {/* Horizontal grid lines */}
        {Array.from({ length: ROWS }, (_, visualRow) => {
          const y = PADDING + visualRow * CELL_SIZE;
          return (
            <line
              key={`hline-${visualRow}`}
              x1={PADDING}
              y1={y}
              x2={PADDING + boardWidth}
              y2={y}
              stroke="#8b4513"
              strokeWidth={1}
            />
          );
        })}

        {/* Vertical grid lines — split at river */}
        {Array.from({ length: COLS }, (_, col) => {
          const x = PADDING + col * CELL_SIZE;
          if (col === 0 || col === COLS - 1) {
            // Edge columns: full line
            return (
              <line
                key={`vline-${col}`}
                x1={x}
                y1={PADDING}
                x2={x}
                y2={PADDING + boardHeight}
                stroke="#8b4513"
                strokeWidth={1}
              />
            );
          } else {
            // Inner columns: split at river
            return (
              <g key={`vline-${col}`}>
                <line
                  x1={x}
                  y1={PADDING}
                  x2={x}
                  y2={riverTopY}
                  stroke="#8b4513"
                  strokeWidth={1}
                />
                <line
                  x1={x}
                  y1={riverBottomY}
                  x2={x}
                  y2={PADDING + boardHeight}
                  stroke="#8b4513"
                  strokeWidth={1}
                />
              </g>
            );
          }
        })}

        {/* River text */}
        <text
          x={PADDING + boardWidth / 4}
          y={(riverTopY + riverBottomY) / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={22}
          fill="#1a5276"
          fontWeight="bold"
          letterSpacing="12"
        >
          楚河
        </text>
        <text
          x={PADDING + (boardWidth * 3) / 4}
          y={(riverTopY + riverBottomY) / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={22}
          fill="#1a5276"
          fontWeight="bold"
          letterSpacing="12"
        >
          漢界
        </text>

        {/* Palace diagonals - Red */}
        <line
          x1={redDiag1.x1} y1={redDiag1.y1}
          x2={redDiag1.x2} y2={redDiag1.y2}
          stroke="#8b4513"
          strokeWidth={1}
        />
        <line
          x1={redDiag2.x1} y1={redDiag2.y1}
          x2={redDiag2.x2} y2={redDiag2.y2}
          stroke="#8b4513"
          strokeWidth={1}
        />

        {/* Palace diagonals - Black */}
        <line
          x1={blackDiag1.x1} y1={blackDiag1.y1}
          x2={blackDiag1.x2} y2={blackDiag1.y2}
          stroke="#8b4513"
          strokeWidth={1}
        />
        <line
          x1={blackDiag2.x1} y1={blackDiag2.y1}
          x2={blackDiag2.x2} y2={blackDiag2.y2}
          stroke="#8b4513"
          strokeWidth={1}
        />
      </svg>

      {/* Intersection cells (absolute positioned over SVG) */}
      {Array.from({ length: ROWS }, (_, boardRowIdx) =>
        Array.from({ length: COLS }, (_, col) => {
          const row = boardRowIdx;
          const piece = board[row][col];
          const cx = toX(col);
          const cy = toY(row);

          const isSelected = selectedPos !== null && selectedPos.row === row && selectedPos.col === col;
          const isLegalMove = legalMoveSet.has(`${row}-${col}`);
          const isLastMove = isLastMoveFrom(row, col) || isLastMoveTo(row, col);

          let cellClasses = 'intersection';
          if (isSelected) cellClasses += ' selected';
          if (isLegalMove) cellClasses += ' legal-move';
          if (isLastMove) cellClasses += ' last-move';

          const pieceChar = piece
            ? piece.color === 'red'
              ? RED_CHARS[piece.type]
              : BLACK_CHARS[piece.type]
            : null;

          const pieceColor = piece
            ? piece.color === 'red'
              ? '#c00'
              : '#000'
            : undefined;

          const pieceClass = piece
            ? `piece ${piece.color === 'red' ? 'piece-red' : 'piece-black'}`
            : undefined;

          return (
            <div
              key={`cell-${row}-${col}`}
              data-testid={`cell-${row}-${col}`}
              className={cellClasses}
              onClick={() => onSquareClick({ row, col })}
              style={{
                position: 'absolute',
                left: cx,
                top: cy,
                width: 0,
                height: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: 50,
                  height: 50,
                  transform: 'translate(-50%, -50%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  boxSizing: 'border-box',
                  ...(isSelected
                    ? { backgroundColor: 'rgba(255, 255, 0, 0.5)', border: '2px solid #ff0' }
                    : isLegalMove
                    ? { backgroundColor: 'rgba(0, 200, 0, 0.3)', border: '2px solid #0c0' }
                    : isLastMove
                    ? { backgroundColor: 'rgba(100, 100, 255, 0.3)', border: '2px dashed #66f' }
                    : {}),
                }}
              >
                {piece && pieceChar && (
                  <div
                    className={pieceClass}
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: '50%',
                      border: `2px solid ${pieceColor}`,
                      backgroundColor: '#f5deb3',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      fontWeight: 'bold',
                      color: pieceColor,
                      userSelect: 'none',
                      boxShadow: '1px 1px 3px rgba(0,0,0,0.4)',
                    }}
                  >
                    {pieceChar}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};