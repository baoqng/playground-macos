// bloom-deps:
import { Color, PieceType, GameStatus } from './types';
import type { Move, BoardState, Position } from './types';

export function toAlgebraic(position: Position): string {
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }
  const { row, col } = position;
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error(`Position out of bounds: row=${row}, col=${col}`);
  }
  const file = String.fromCharCode('a'.charCodeAt(0) + col);
  // row 0 = rank 8, row 7 = rank 1
  const rank = 8 - row;
  return `${file}${rank}`;
}

export function fromAlgebraic(notation: string): Position {
  if (typeof notation !== 'string') {
    throw new TypeError('notation must be a string');
  }
  if (notation.length !== 2) {
    throw new Error(`Invalid algebraic notation: ${notation}`);
  }
  const file = notation[0];
  const rankChar = notation[1];
  const col = file.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = parseInt(rankChar, 10);
  if (isNaN(rank) || col < 0 || col > 7 || rank < 1 || rank > 8) {
    throw new Error(`Invalid algebraic notation: ${notation}`);
  }
  // rank 1 = row 7, rank 8 = row 0
  const row = 8 - rank;
  return { row, col };
}

function pieceTypeToLetter(type: PieceType): string {
  switch (type) {
    case PieceType.King: return 'K';
    case PieceType.Queen: return 'Q';
    case PieceType.Rook: return 'R';
    case PieceType.Bishop: return 'B';
    case PieceType.Knight: return 'N';
    case PieceType.Pawn: return '';
    default: return '';
  }
}

function promotionPieceToLetter(type: PieceType): string {
  switch (type) {
    case PieceType.Queen: return 'Q';
    case PieceType.Rook: return 'R';
    case PieceType.Bishop: return 'B';
    case PieceType.Knight: return 'N';
    default: return 'Q';
  }
}

function isKingInCheckAfterMove(board: BoardState, color: Color): boolean {
  // Find king position
  let kingRow = -1;
  let kingCol = -1;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (
        piece !== null &&
        typeof piece === 'object' &&
        piece.type === PieceType.King &&
        piece.color === color
      ) {
        kingRow = r;
        kingCol = c;
      }
    }
  }
  if (kingRow === -1) return false;

  const attackingColor = color === Color.White ? Color.Black : Color.White;
  return isSquareAttackedLocal(board, { row: kingRow, col: kingCol }, attackingColor);
}

function isSquareAttackedLocal(board: BoardState, position: Position, attackingColor: Color): boolean {
  const { row, col } = position;

  // Check pawn attacks
  // If attacking color is White, white pawns are at row+1 (screen-top-to-bottom, white rows 6-7)
  // White pawns attack upward (decreasing row): a white pawn at row+1 attacks row
  // Black pawns attack downward (increasing row): a black pawn at row-1 attacks row
  if (attackingColor === Color.White) {
    // White pawn attack source: row+1
    const pawnRow = row + 1;
    if (pawnRow >= 0 && pawnRow <= 7) {
      for (const dc of [-1, 1]) {
        const pawnCol = col + dc;
        if (pawnCol >= 0 && pawnCol <= 7) {
          const p = board[pawnRow][pawnCol];
          if (p !== null && typeof p === 'object' && p.type === PieceType.Pawn && p.color === Color.White) {
            return true;
          }
        }
      }
    }
  } else {
    // Black pawn attack source: row-1
    const pawnRow = row - 1;
    if (pawnRow >= 0 && pawnRow <= 7) {
      for (const dc of [-1, 1]) {
        const pawnCol = col + dc;
        if (pawnCol >= 0 && pawnCol <= 7) {
          const p = board[pawnRow][pawnCol];
          if (p !== null && typeof p === 'object' && p.type === PieceType.Pawn && p.color === Color.Black) {
            return true;
          }
        }
      }
    }
  }

  // Knight attacks
  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
      const p = board[nr][nc];
      if (p !== null && typeof p === 'object' && p.type === PieceType.Knight && p.color === attackingColor) {
        return true;
      }
    }
  }

  // Sliding pieces: rook/queen (orthogonal)
  const orthDirs: [number, number][] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  for (const [dr, dc] of orthDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
      const p = board[nr][nc];
      if (p !== null && typeof p === 'object') {
        if (p.color === attackingColor && (p.type === PieceType.Rook || p.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Sliding pieces: bishop/queen (diagonal)
  const diagDirs: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const [dr, dc] of diagDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
      const p = board[nr][nc];
      if (p !== null && typeof p === 'object') {
        if (p.color === attackingColor && (p.type === PieceType.Bishop || p.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // King attacks
  const kingOffsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingOffsets) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr <= 7 && nc >= 0 && nc <= 7) {
      const p = board[nr][nc];
      if (p !== null && typeof p === 'object' && p.type === PieceType.King && p.color === attackingColor) {
        return true;
      }
    }
  }

  return false;
}

function simulateMoveOnBoard(board: BoardState, move: Move): BoardState {
  // Deep clone
  const newBoard: BoardState = board.map(row => [...row]);

  const { from, to, piece, isEnPassant, isCastling, castlingSide, isPromotion, promotionPiece } = move;

  // Place piece on destination
  const movedPiece = isPromotion && promotionPiece
    ? { type: promotionPiece, color: piece.color }
    : { ...piece };

  newBoard[to.row][to.col] = movedPiece;
  newBoard[from.row][from.col] = null;

  // En passant: remove captured pawn
  if (isEnPassant === true) {
    // The captured pawn is at to.col, from.row
    newBoard[from.row][to.col] = null;
  }

  // Castling: move rook
  if (isCastling === true) {
    if (castlingSide === 'kingside') {
      const rookFromCol = 7;
      const rookToCol = 5;
      newBoard[to.row][rookToCol] = newBoard[to.row][rookFromCol];
      newBoard[to.row][rookFromCol] = null;
    } else if (castlingSide === 'queenside') {
      const rookFromCol = 0;
      const rookToCol = 3;
      newBoard[to.row][rookToCol] = newBoard[to.row][rookFromCol];
      newBoard[to.row][rookFromCol] = null;
    }
  }

  return newBoard;
}

export function toAlgebraicNotation(move: Move, board: BoardState, allLegalMoves: Move[]): string {
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a non-null object');
  }
  if (!Array.isArray(board)) {
    throw new TypeError('board must be an array');
  }
  if (!Array.isArray(allLegalMoves)) {
    throw new TypeError('allLegalMoves must be an array');
  }

  const { from, to, piece, isCastling, castlingSide, isPromotion, promotionPiece, captured, isEnPassant } = move;

  // Castling
  if (isCastling === true) {
    const baseNotation = castlingSide === 'kingside' ? 'O-O' : 'O-O-O';
    const newBoard = simulateMoveOnBoard(board, move);
    const opponentColor = piece.color === Color.White ? Color.Black : Color.White;
    const inCheck = isKingInCheckAfterMove(newBoard, opponentColor);
    return inCheck ? `${baseNotation}+` : baseNotation;
  }

  const pieceLetter = pieceTypeToLetter(piece.type);
  const toSquare = toAlgebraic(to);

  let disambiguation = '';
  let captureStr = '';

  // Capture notation
  const isCapture = (captured !== undefined && captured !== null) || isEnPassant === true;
  if (isCapture) {
    captureStr = 'x';
  }

  // Pawn moves
  if (piece.type === PieceType.Pawn) {
    const fromFile = String.fromCharCode('a'.charCodeAt(0) + from.col);

    if (isCapture) {
      // Find other pawns of same color that can capture same square
      disambiguation = fromFile;
    }

    let notation = isCapture
      ? `${fromFile}x${toSquare}`
      : toSquare;

    // Promotion
    if (isPromotion === true && promotionPiece !== undefined) {
      notation += `=${promotionPieceToLetter(promotionPiece)}`;
    }

    // Check indicator
    const newBoard = simulateMoveOnBoard(board, move);
    const opponentColor = piece.color === Color.White ? Color.Black : Color.White;
    const inCheck = isKingInCheckAfterMove(newBoard, opponentColor);
    if (inCheck) {
      notation += '+';
    }

    return notation;
  }

  // Non-pawn piece disambiguation
  // Find other pieces of same type/color that can also move to the same square
  const ambiguousMoves = allLegalMoves.filter(m => {
    if (m === move) return false;
    if (typeof m !== 'object' || m === null) return false;
    if (typeof m.piece !== 'object' || m.piece === null) return false;
    return (
      m.piece.type === piece.type &&
      m.piece.color === piece.color &&
      m.to.row === to.row &&
      m.to.col === to.col &&
      !(m.from.row === from.row && m.from.col === from.col)
    );
  });

  if (ambiguousMoves.length > 0) {
    const fromFile = String.fromCharCode('a'.charCodeAt(0) + from.col);
    const fromRank = String(8 - from.row);

    // Check if file disambiguation is enough
    const sameFile = ambiguousMoves.some(m => m.from.col === from.col);
    const sameRank = ambiguousMoves.some(m => m.from.row === from.row);

    if (!sameFile) {
      disambiguation = fromFile;
    } else if (!sameRank) {
      disambiguation = fromRank;
    } else {
      disambiguation = `${fromFile}${fromRank}`;
    }
  }

  let notation = `${pieceLetter}${disambiguation}${captureStr}${toSquare}`;

  // Check indicator
  const newBoard = simulateMoveOnBoard(board, move);
  const opponentColor = piece.color === Color.White ? Color.Black : Color.White;
  const inCheck = isKingInCheckAfterMove(newBoard, opponentColor);
  if (inCheck) {
    notation += '+';
  }

  return notation;
}

export function formatGameStatus(status: GameStatus, turn: Color): string {
  if (typeof status !== 'string') {
    throw new TypeError('status must be a string');
  }
  if (typeof turn !== 'string') {
    throw new TypeError('turn must be a string');
  }

  switch (status) {
    case GameStatus.Active:
      return `${turn}'s turn`;
    case GameStatus.Check:
      return `${turn} is in check!`;
    case GameStatus.Checkmate: {
      const winner = turn === Color.White ? Color.Black : Color.White;
      return `Checkmate! ${winner} wins!`;
    }
    case GameStatus.Stalemate:
      return 'Stalemate! The game is a draw.';
    case GameStatus.Draw:
      return 'Draw! The game is over.';
    default:
      return `${turn}'s turn`;
  }
}

export function formatMoveHistory(moves: Move[], boards: BoardState[]): string[] {
  if (!Array.isArray(moves)) {
    throw new TypeError('moves must be an array');
  }
  if (!Array.isArray(boards)) {
    throw new TypeError('boards must be an array');
  }

  const result: string[] = [];

  for (let i = 0; i < moves.length; i++) {
    const move = moves[i];
    if (typeof move !== 'object' || move === null) {
      try {
        result.push('?');
      } catch (err) {
        throw err;
      }
      continue;
    }

    // The board before this move is boards[i], or boards[0] if not available
    const boardBefore: BoardState = (boards[i] !== undefined && Array.isArray(boards[i]))
      ? boards[i]
      : (Array.isArray(boards[0]) ? boards[0] : []);

    // All legal moves at this point — we don't have them, so pass empty array
    // This means disambiguation won't work perfectly without legal move context,
    // but we do our best
    let notation = '';
    try {
      notation = toAlgebraicNotation(move, boardBefore, []);
    } catch (err) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error(String(err));
    }

    result.push(notation);
  }

  return result;
}