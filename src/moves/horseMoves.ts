// bloom-deps:

import { Board, Position, Color, Move, Piece } from '../types';
import { getCell } from '../boardUtils';
import { isInBounds } from '../validation/positionChecks';

export function generateHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  try {
    if (!isInBounds(pos)) {
      return [];
    }

    let piece: Piece | null = null;
    try {
      piece = getCell(board, pos);
    } catch (err) {
      console.error('generateHorseMoves: error calling getCell for pos', pos, err);
      return [];
    }

    if (piece === null || piece === undefined) {
      return [];
    }

    if (piece.type !== 'horse' || piece.color !== color) {
      return [];
    }

    const { row: R, col: C } = pos;
    const moves: Move[] = [];

    const legDirections: Array<{
      legOffset: { dr: number; dc: number };
      destinations: Array<{ dr: number; dc: number }>;
    }> = [
      {
        legOffset: { dr: 1, dc: 0 },
        destinations: [
          { dr: 2, dc: -1 },
          { dr: 2, dc: 1 },
        ],
      },
      {
        legOffset: { dr: -1, dc: 0 },
        destinations: [
          { dr: -2, dc: -1 },
          { dr: -2, dc: 1 },
        ],
      },
      {
        legOffset: { dr: 0, dc: 1 },
        destinations: [
          { dr: 1, dc: 2 },
          { dr: -1, dc: 2 },
        ],
      },
      {
        legOffset: { dr: 0, dc: -1 },
        destinations: [
          { dr: 1, dc: -2 },
          { dr: -1, dc: -2 },
        ],
      },
    ];

    for (const { legOffset, destinations } of legDirections) {
      try {
        const legPos: Position = {
          row: R + legOffset.dr,
          col: C + legOffset.dc,
        };

        if (!isInBounds(legPos)) {
          continue;
        }

        let legCell: Piece | null = null;
        try {
          legCell = getCell(board, legPos);
        } catch (err) {
          console.error('generateHorseMoves: error calling getCell for legPos', legPos, err);
          continue;
        }

        if (legCell !== null && legCell !== undefined) {
          continue;
        }

        for (const destOffset of destinations) {
          try {
            const destPos: Position = {
              row: R + destOffset.dr,
              col: C + destOffset.dc,
            };

            if (!isInBounds(destPos)) {
              continue;
            }

            let destCell: Piece | null = null;
            try {
              destCell = getCell(board, destPos);
            } catch (err) {
              console.error('generateHorseMoves: error calling getCell for destPos', destPos, err);
              continue;
            }

            if (destCell !== null && destCell !== undefined) {
              if (destCell.color === color) {
                continue;
              }

              const move: Move = {
                from: { row: R, col: C },
                to: { row: destPos.row, col: destPos.col },
                captured: destCell,
              };
              moves.push(move);
            } else {
              const move: Move = {
                from: { row: R, col: C },
                to: { row: destPos.row, col: destPos.col },
                captured: undefined,
              };
              moves.push(move);
            }
          } catch (err) {
            console.error('generateHorseMoves: error processing destination offset', destOffset, err);
            continue;
          }
        }
      } catch (err) {
        console.error('generateHorseMoves: error processing leg direction', legOffset, err);
        continue;
      }
    }

    return moves;
  } catch (err) {
    console.error('generateHorseMoves: unexpected error', err);
    return [];
  }
}