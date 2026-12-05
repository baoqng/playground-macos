// bloom-deps:
import { Move, Piece, PieceType, Color, GameStatus } from './types';

function colToFile(col: number): string {
  return String.fromCharCode('a'.charCodeAt(0) + col);
}

function rowToRank(row: number): string {
  // row 0 = rank 8, row 7 = rank 1
  return String.fromCharCode('8'.charCodeAt(0) - row);
}

function pieceTypeToLetter(type: PieceType): string {
  switch (type) {
    case PieceType.King:   return 'K';
    case PieceType.Queen:  return 'Q';
    case PieceType.Rook:   return 'R';
    case PieceType.Bishop: return 'B';
    case PieceType.Knight: return 'N';
    case PieceType.Pawn:   return '';
    default:               return '';
  }
}

function promotionTypeToLetter(type: PieceType): string {
  switch (type) {
    case PieceType.Queen:  return 'Q';
    case PieceType.Rook:   return 'R';
    case PieceType.Bishop: return 'B';
    case PieceType.Knight: return 'N';
    default:               return 'Q';
  }
}

function applyMoveToBoard(
  move: Move,
  board: (Piece | null)[][]
): (Piece | null)[][] {
  // Deep copy board
  const newBoard: (Piece | null)[][] = board.map(row => row.map(cell => cell ? { ...cell } : null));

  const { from, to, isCastling, isEnPassant, promotion } = move;

  const piece = newBoard[from.row][from.col];
  if (!piece) return newBoard;

  newBoard[to.row][to.col] = promotion
    ? { type: promotion, color: piece.color, hasMoved: true }
    : { ...piece, hasMoved: true };
  newBoard[from.row][from.col] = null;

  if (isEnPassant) {
    // The captured pawn is on the same row as 'from', same col as 'to'
    newBoard[from.row][to.col] = null;
  }

  if (isCastling) {
    // Determine kingside vs queenside
    if (to.col > from.col) {
      // Kingside: rook from col 7 to col 5
      const rook = newBoard[from.row][7];
      if (rook) {
        newBoard[from.row][5] = { ...rook, hasMoved: true };
        newBoard[from.row][7] = null;
      }
    } else {
      // Queenside: rook from col 0 to col 3
      const rook = newBoard[from.row][0];
      if (rook) {
        newBoard[from.row][3] = { ...rook, hasMoved: true };
        newBoard[from.row][0] = null;
      }
    }
  }

  return newBoard;
}

function findKing(board: (Piece | null)[][], color: Color): { row: number; col: number } | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === PieceType.King && p.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

function isSquareAttackedBy(
  board: (Piece | null)[][],
  targetRow: number,
  targetCol: number,
  attackerColor: Color
): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.color !== attackerColor) continue;

      if (p.type === PieceType.Pawn) {
        // Pawn attacks diagonally forward in direction of movement
        // White pawns (rows 6-7 start) attack upward: row decreasing, so they attack from row+1
        // Black pawns (rows 0-1 start) attack downward: row increasing, so they attack from row-1
        // Per spec: White pawn at (r,c) attacks (r-1, c±1); Black pawn at (r,c) attacks (r+1, c±1)
        if (attackerColor === Color.White) {
          // White pawn attacks squares at row-1
          if (r - 1 === targetRow && (c - 1 === targetCol || c + 1 === targetCol)) {
            return true;
          }
        } else {
          // Black pawn attacks squares at row+1
          if (r + 1 === targetRow && (c - 1 === targetCol || c + 1 === targetCol)) {
            return true;
          }
        }
        continue;
      }

      if (p.type === PieceType.Knight) {
        const dr = Math.abs(r - targetRow);
        const dc = Math.abs(c - targetCol);
        if ((dr === 2 && dc === 1) || (dr === 1 && dc === 2)) return true;
        continue;
      }

      if (p.type === PieceType.King) {
        if (Math.abs(r - targetRow) <= 1 && Math.abs(c - targetCol) <= 1 &&
            (r !== targetRow || c !== targetCol)) {
          return true;
        }
        continue;
      }

      if (p.type === PieceType.Rook || p.type === PieceType.Queen) {
        if (r === targetRow) {
          const minC = Math.min(c, targetCol) + 1;
          const maxC = Math.max(c, targetCol);
          let blocked = false;
          for (let cc = minC; cc < maxC; cc++) {
            if (board[r][cc] !== null) { blocked = true; break; }
          }
          if (!blocked) return true;
        }
        if (c === targetCol) {
          const minR = Math.min(r, targetRow) + 1;
          const maxR = Math.max(r, targetRow);
          let blocked = false;
          for (let rr = minR; rr < maxR; rr++) {
            if (board[rr][c] !== null) { blocked = true; break; }
          }
          if (!blocked) return true;
        }
      }

      if (p.type === PieceType.Bishop || p.type === PieceType.Queen) {
        const dr2 = targetRow - r;
        const dc2 = targetCol - c;
        if (Math.abs(dr2) === Math.abs(dc2) && dr2 !== 0) {
          const stepR = dr2 > 0 ? 1 : -1;
          const stepC = dc2 > 0 ? 1 : -1;
          let blocked = false;
          let rr = r + stepR;
          let cc = c + stepC;
          while (rr !== targetRow || cc !== targetCol) {
            if (board[rr][cc] !== null) { blocked = true; break; }
            rr += stepR;
            cc += stepC;
          }
          if (!blocked) return true;
        }
      }
    }
  }
  return false;
}

function isInCheckAfterMove(
  move: Move,
  board: (Piece | null)[][],
  movingColor: Color
): boolean {
  const newBoard = applyMoveToBoard(move, board);
  const kingPos = findKing(newBoard, movingColor);
  if (!kingPos) return false;
  const opponentColor = movingColor === Color.White ? Color.Black : Color.White;
  return isSquareAttackedBy(newBoard, kingPos.row, kingPos.col, opponentColor);
}

function hasLegalMovesForColor(
  board: (Piece | null)[][],
  color: Color,
  enPassantTarget: { row: number; col: number } | null
): boolean {
  // Generate pseudo-legal moves and check if any leave the king safe
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;
      const moves = generatePseudoLegalMoves(board, r, c, color, enPassantTarget);
      for (const m of moves) {
        if (!isInCheckAfterMove(m, board, color)) return true;
      }
    }
  }
  return false;
}

function generatePseudoLegalMoves(
  board: (Piece | null)[][],
  row: number,
  col: number,
  color: Color,
  enPassantTarget: { row: number; col: number } | null
): Move[] {
  const piece = board[row][col];
  if (!piece) return [];
  const moves: Move[] = [];
  const opponent = color === Color.White ? Color.Black : Color.White;

  const addMove = (toRow: number, toCol: number, opts?: Partial<Move>) => {
    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) return;
    const target = board[toRow][toCol];
    if (target && target.color === color) return;
    moves.push({
      from: { row, col },
      to: { row: toRow, col: toCol },
      captured: target || null,
      promotion: null,
      isCastling: false,
      isEnPassant: false,
      ...opts,
    });
  };

  const addSliding = (directions: [number, number][]) => {
    for (const [dr, dc] of directions) {
      let r = row + dr, c = col + dc;
      while (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const target = board[r][c];
        if (target) {
          if (target.color === opponent) {
            moves.push({ from: { row, col }, to: { row: r, col: c }, captured: target, promotion: null, isCastling: false, isEnPassant: false });
          }
          break;
        }
        moves.push({ from: { row, col }, to: { row: r, col: c }, captured: null, promotion: null, isCastling: false, isEnPassant: false });
        r += dr; c += dc;
      }
    }
  };

  switch (piece.type) {
    case PieceType.Pawn: {
      // White moves up (row decreases), Black moves down (row increases)
      const dir = color === Color.White ? -1 : 1;
      const startRow = color === Color.White ? 6 : 1;
      const promotionRow = color === Color.White ? 0 : 7;

      // Single push
      const oneAhead = row + dir;
      if (oneAhead >= 0 && oneAhead <= 7 && board[oneAhead][col] === null) {
        if (oneAhead === promotionRow) {
          for (const pt of [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight]) {
            moves.push({ from: { row, col }, to: { row: oneAhead, col }, captured: null, promotion: pt, isCastling: false, isEnPassant: false });
          }
        } else {
          moves.push({ from: { row, col }, to: { row: oneAhead, col }, captured: null, promotion: null, isCastling: false, isEnPassant: false });
        }
        // Double push from start row
        if (row === startRow) {
          const twoAhead = row + 2 * dir;
          if (twoAhead >= 0 && twoAhead <= 7 && board[twoAhead][col] === null) {
            moves.push({ from: { row, col }, to: { row: twoAhead, col }, captured: null, promotion: null, isCastling: false, isEnPassant: false });
          }
        }
      }

      // Captures
      for (const dc of [-1, 1]) {
        const captureCol = col + dc;
        if (captureCol < 0 || captureCol > 7) continue;
        const captureRow = row + dir;
        if (captureRow < 0 || captureRow > 7) continue;
        const target = board[captureRow][captureCol];
        if (target && target.color === opponent) {
          if (captureRow === promotionRow) {
            for (const pt of [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight]) {
              moves.push({ from: { row, col }, to: { row: captureRow, col: captureCol }, captured: target, promotion: pt, isCastling: false, isEnPassant: false });
            }
          } else {
            moves.push({ from: { row, col }, to: { row: captureRow, col: captureCol }, captured: target, promotion: null, isCastling: false, isEnPassant: false });
          }
        }
        // En passant
        if (enPassantTarget && captureRow === enPassantTarget.row && captureCol === enPassantTarget.col) {
          const capturedPawn: Piece = { type: PieceType.Pawn, color: opponent, hasMoved: true };
          moves.push({ from: { row, col }, to: { row: captureRow, col: captureCol }, captured: capturedPawn, promotion: null, isCastling: false, isEnPassant: true });
        }
      }
      break;
    }
    case PieceType.Knight: {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        addMove(row + dr, col + dc);
      }
      break;
    }
    case PieceType.Bishop: {
      addSliding([[1,1],[1,-1],[-1,1],[-1,-1]]);
      break;
    }
    case PieceType.Rook: {
      addSliding([[1,0],[-1,0],[0,1],[0,-1]]);
      break;
    }
    case PieceType.Queen: {
      addSliding([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]);
      break;
    }
    case PieceType.King: {
      for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
        addMove(row + dr, col + dc);
      }
      break;
    }
  }

  return moves;
}

export function moveToAlgebraic(
  move: Move,
  board: (Piece | null)[][],
  legalMoves: Move[]
): string {
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a Move object');
  }
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (!Array.isArray(legalMoves)) {
    throw new TypeError('legalMoves must be an array');
  }

  const { from, to, captured, promotion, isCastling, isEnPassant } = move;

  // Handle castling
  if (isCastling) {
    const isKingside = to.col > from.col;
    // Determine check/checkmate after move
    const suffix = getCheckSuffix(move, board);
    return isKingside ? `O-O${suffix}` : `O-O-O${suffix}`;
  }

  const piece = board[from.row][from.col];
  if (!piece) {
    // Fallback: try to infer from legalMoves context
    return `${colToFile(to.col)}${rowToRank(to.row)}`;
  }

  const pieceLetter = pieceTypeToLetter(piece.type);
  const destFile = colToFile(to.col);
  const destRank = rowToRank(to.row);
  const isCapture = captured !== null || isEnPassant;

  let disambiguation = '';

  if (piece.type !== PieceType.Pawn) {
    // Find other pieces of same type/color that can also move to the same destination
    const ambiguous = legalMoves.filter(m => {
      if (m.from.row === from.row && m.from.col === from.col) return false;
      if (m.to.row !== to.row || m.to.col !== to.col) return false;
      const p = board[m.from.row][m.from.col];
      if (!p) return false;
      return p.type === piece.type && p.color === piece.color;
    });

    if (ambiguous.length > 0) {
      // Need disambiguation
      const sameFile = ambiguous.some(m => m.from.col === from.col);
      const sameRank = ambiguous.some(m => m.from.row === from.row);

      if (!sameFile) {
        // File is unique among ambiguous — use file
        disambiguation = colToFile(from.col);
      } else if (!sameRank) {
        // Rank is unique
        disambiguation = rowToRank(from.row);
      } else {
        // Need both
        disambiguation = `${colToFile(from.col)}${rowToRank(from.row)}`;
      }
    }
  }

  let notation = '';

  if (piece.type === PieceType.Pawn) {
    if (isCapture) {
      notation = `${colToFile(from.col)}x${destFile}${destRank}`;
    } else {
      notation = `${destFile}${destRank}`;
    }
    if (promotion) {
      notation += `=${promotionTypeToLetter(promotion)}`;
    }
  } else {
    notation = pieceLetter + disambiguation;
    if (isCapture) notation += 'x';
    notation += `${destFile}${destRank}`;
  }

  notation += getCheckSuffix(move, board);

  return notation;
}

function getCheckSuffix(move: Move, board: (Piece | null)[][]): string {
  const piece = board[move.from.row][move.from.col];
  if (!piece) return '';

  const newBoard = applyMoveToBoard(move, board);
  const opponentColor = piece.color === Color.White ? Color.Black : Color.White;
  const opponentKingPos = findKing(newBoard, opponentColor);
  if (!opponentKingPos) return '';

  const inCheck = isSquareAttackedBy(newBoard, opponentKingPos.row, opponentKingPos.col, piece.color);
  if (!inCheck) return '';

  // Check if opponent has any legal moves (to determine checkmate)
  const hasEscape = hasLegalMovesForColor(newBoard, opponentColor, null);
  if (!hasEscape) return '#';
  return '+';
}