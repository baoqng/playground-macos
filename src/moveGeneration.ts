// bloom-deps:
import { Board, Position, Move, Piece, MoveType } from './types';
import { getPieceAt } from './board';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function createMove(
  from: Position,
  to: Position,
  piece: Piece,
  board: Board,
  moveType: MoveType = 'normal'
): Move {
  const targetSquare = getPieceAt(board, to);
  const capturedPiece = targetSquare ?? undefined;
  const actualMoveType: MoveType = capturedPiece ? 'capture' : moveType;
  return {
    from,
    to,
    piece,
    capturedPiece,
    moveType: actualMoveType
  };
}

function generatePawnMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const { row, col } = position;

  // Black occupies rows 0-1, White occupies rows 6-7
  // Black pawns move in increasing row direction (downward index), White pawns move in decreasing row direction
  const direction = piece.color === 'black' ? 1 : -1;
  const startRow = piece.color === 'black' ? 1 : 6;
  const promotionRow = piece.color === 'black' ? 7 : 0;

  // Single push forward
  const oneAhead = row + direction;
  if (isInBounds(oneAhead, col)) {
    const oneAheadSquare = getPieceAt(board, { row: oneAhead, col });
    if (oneAheadSquare === null) {
      if (oneAhead === promotionRow) {
        const promotionPieces: Array<'queen' | 'rook' | 'bishop' | 'knight'> = ['queen', 'rook', 'bishop', 'knight'];
        for (const promo of promotionPieces) {
          moves.push({
            from: position,
            to: { row: oneAhead, col },
            piece,
            moveType: 'promotion',
            promotionPiece: promo
          });
        }
      } else {
        moves.push({
          from: position,
          to: { row: oneAhead, col },
          piece,
          moveType: 'normal'
        });

        // Double push from starting row
        if (row === startRow) {
          const twoAhead = row + direction * 2;
          if (isInBounds(twoAhead, col)) {
            const twoAheadSquare = getPieceAt(board, { row: twoAhead, col });
            if (twoAheadSquare === null) {
              moves.push({
                from: position,
                to: { row: twoAhead, col },
                piece,
                moveType: 'normal'
              });
            }
          }
        }
      }
    }
  }

  // Diagonal captures
  const captureCols = [col - 1, col + 1];
  for (const captureCol of captureCols) {
    if (isInBounds(oneAhead, captureCol)) {
      const targetSquare = getPieceAt(board, { row: oneAhead, col: captureCol });
      if (targetSquare !== null && targetSquare.color !== piece.color) {
        if (oneAhead === promotionRow) {
          const promotionPieces: Array<'queen' | 'rook' | 'bishop' | 'knight'> = ['queen', 'rook', 'bishop', 'knight'];
          for (const promo of promotionPieces) {
            moves.push({
              from: position,
              to: { row: oneAhead, col: captureCol },
              piece,
              capturedPiece: targetSquare,
              moveType: 'promotion',
              promotionPiece: promo
            });
          }
        } else {
          moves.push({
            from: position,
            to: { row: oneAhead, col: captureCol },
            piece,
            capturedPiece: targetSquare,
            moveType: 'capture'
          });
        }
      }
    }
  }

  return moves;
}

function generateRookMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 }
  ];

  for (const { dr, dc } of directions) {
    let r = position.row + dr;
    let c = position.col + dc;
    while (isInBounds(r, c)) {
      const target = getPieceAt(board, { row: r, col: c });
      if (target === null) {
        moves.push(createMove(position, { row: r, col: c }, piece, board, 'normal'));
      } else {
        if (target.color !== piece.color) {
          moves.push(createMove(position, { row: r, col: c }, piece, board, 'capture'));
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function generateKnightMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const offsets = [
    { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
    { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
    { dr: 1, dc: -2 }, { dr: 1, dc: 2 },
    { dr: 2, dc: -1 }, { dr: 2, dc: 1 }
  ];

  for (const { dr, dc } of offsets) {
    const r = position.row + dr;
    const c = position.col + dc;
    if (isInBounds(r, c)) {
      const target = getPieceAt(board, { row: r, col: c });
      if (target === null || target.color !== piece.color) {
        moves.push(createMove(position, { row: r, col: c }, piece, board));
      }
    }
  }

  return moves;
}

function generateBishopMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const directions = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 }
  ];

  for (const { dr, dc } of directions) {
    let r = position.row + dr;
    let c = position.col + dc;
    while (isInBounds(r, c)) {
      const target = getPieceAt(board, { row: r, col: c });
      if (target === null) {
        moves.push(createMove(position, { row: r, col: c }, piece, board, 'normal'));
      } else {
        if (target.color !== piece.color) {
          moves.push(createMove(position, { row: r, col: c }, piece, board, 'capture'));
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function generateQueenMoves(board: Board, position: Position, piece: Piece): Move[] {
  return [
    ...generateRookMoves(board, position, piece),
    ...generateBishopMoves(board, position, piece)
  ];
}

function generateKingMoves(board: Board, position: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const offsets = [
    { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
    { dr: 0, dc: -1 },                       { dr: 0, dc: 1 },
    { dr: 1, dc: -1 },  { dr: 1, dc: 0 },  { dr: 1, dc: 1 }
  ];

  for (const { dr, dc } of offsets) {
    const r = position.row + dr;
    const c = position.col + dc;
    if (isInBounds(r, c)) {
      const target = getPieceAt(board, { row: r, col: c });
      if (target === null || target.color !== piece.color) {
        moves.push(createMove(position, { row: r, col: c }, piece, board));
      }
    }
  }

  return moves;
}

export function getPseudoLegalMoves(board: Board, position: Position): Move[] {
  if (!board || !position) {
    throw new TypeError('board and position are required');
  }

  if (
    typeof position.row !== 'number' ||
    typeof position.col !== 'number' ||
    !isInBounds(position.row, position.col)
  ) {
    throw new TypeError('position must have valid row and col numbers within board bounds');
  }

  const piece = getPieceAt(board, position);

  if (piece === null) {
    return [];
  }

  switch (piece.type) {
    case 'pawn':
      return generatePawnMoves(board, position, piece);
    case 'rook':
      return generateRookMoves(board, position, piece);
    case 'knight':
      return generateKnightMoves(board, position, piece);
    case 'bishop':
      return generateBishopMoves(board, position, piece);
    case 'queen':
      return generateQueenMoves(board, position, piece);
    case 'king':
      return generateKingMoves(board, position, piece);
    default:
      return [];
  }
}