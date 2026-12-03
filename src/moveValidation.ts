import { Board, GameState, Move, PieceColor, Position, Piece, PieceType, Square } from './types';
import { cloneBoard, getPieceAt, setPieceAt } from './board';
import { getPseudoLegalMoves } from './moveGeneration';
import { getCastlingMoves, getEnPassantMoves, getPromotionMoves } from './specialMoves';

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row <= 7 && col >= 0 && col <= 7;
}

function isSquareAttackedByColor(board: Board, position: Position, attackerColor: PieceColor): boolean {
  const { row, col } = position;

  // Check pawn attacks (special-case pawn diagonal attacks)
  const pawnDirection = attackerColor === 'white' ? 1 : -1;
  const pawnAttackRow = row + pawnDirection;
  if (isInBounds(pawnAttackRow, col - 1)) {
    const piece = board[pawnAttackRow][col - 1];
    if (piece && piece.type === 'pawn' && piece.color === attackerColor) {
      return true;
    }
  }
  if (isInBounds(pawnAttackRow, col + 1)) {
    const piece = board[pawnAttackRow][col + 1];
    if (piece && piece.type === 'pawn' && piece.color === attackerColor) {
      return true;
    }
  }

  // Check knight attacks
  const knightMoves = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece && piece.type === 'knight' && piece.color === attackerColor) {
        return true;
      }
    }
  }

  // Check rook/queen attacks (horizontal and vertical)
  const rookDirections = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of rookDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === attackerColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check bishop/queen attacks (diagonal)
  const bishopDirections = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of bishopDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === attackerColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board[r][c];
      if (piece && piece.type === 'king' && piece.color === attackerColor) {
        return true;
      }
    }
  }

  return false;
}

function findKing(board: Board, color: PieceColor): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === 'king' && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  const kingPosition = findKing(board, color);
  if (!kingPosition) {
    return false;
  }
  const attackerColor: PieceColor = color === 'white' ? 'black' : 'white';
  return isSquareAttackedByColor(board, kingPosition, attackerColor);
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);

  const { from, to, piece, moveType, promotionPiece } = move;

  // Remove piece from source
  setPieceAt(newBoard, from, null);

  // Handle en passant capture
  if (moveType === 'enPassant') {
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);
  }

  // Handle promotion
  if (moveType === 'promotion' && promotionPiece) {
    const promotedPiece: Piece = { type: promotionPiece, color: piece.color };
    setPieceAt(newBoard, to, promotedPiece);
  } else {
    setPieceAt(newBoard, to, piece);
  }

  // Handle castling - move the rook
  if (moveType === 'castleKingside') {
    const rookRow = from.row;
    const rookFromCol = 7;
    const rookToCol = 5;
    const rook = getPieceAt(newBoard, { row: rookRow, col: rookFromCol });
    setPieceAt(newBoard, { row: rookRow, col: rookFromCol }, null);
    setPieceAt(newBoard, { row: rookRow, col: rookToCol }, rook);
  }

  if (moveType === 'castleQueenside') {
    const rookRow = from.row;
    const rookFromCol = 0;
    const rookToCol = 3;
    const rook = getPieceAt(newBoard, { row: rookRow, col: rookFromCol });
    setPieceAt(newBoard, { row: rookRow, col: rookFromCol }, null);
    setPieceAt(newBoard, { row: rookRow, col: rookToCol }, rook);
  }

  return newBoard;
}

function doesMoveLeavKingInCheck(board: Board, move: Move): boolean {
  const newBoard = applyMoveToBoard(board, move);
  const kingPosition = findKing(newBoard, move.piece.color);
  if (!kingPosition) {
    return false;
  }
  const attackerColor: PieceColor = move.piece.color === 'white' ? 'black' : 'white';
  return isSquareAttackedByColor(newBoard, kingPosition, attackerColor);
}

function isCastlingMoveSafe(board: Board, move: Move): boolean {
  const { from, moveType, piece } = move;
  const color = piece.color;
  const attackerColor: PieceColor = color === 'white' ? 'black' : 'white';

  // King cannot castle through check or while in check
  if (isSquareAttackedByColor(board, from, attackerColor)) {
    return false;
  }

  if (moveType === 'castleKingside') {
    // King passes through col 5 and lands on col 6
    if (isSquareAttackedByColor(board, { row: from.row, col: 5 }, attackerColor)) {
      return false;
    }
    if (isSquareAttackedByColor(board, { row: from.row, col: 6 }, attackerColor)) {
      return false;
    }
  }

  if (moveType === 'castleQueenside') {
    // King passes through col 3 and lands on col 2
    if (isSquareAttackedByColor(board, { row: from.row, col: 3 }, attackerColor)) {
      return false;
    }
    if (isSquareAttackedByColor(board, { row: from.row, col: 2 }, attackerColor)) {
      return false;
    }
  }

  return true;
}

export function getLegalMoves(gameState: GameState, position: Position): Move[] {
  const { board, castlingRights, enPassantTarget, currentTurn } = gameState;

  const piece = getPieceAt(board, position);
  if (!piece) {
    return [];
  }

  // Only allow moving pieces of the current player's color
  if (currentTurn && piece.color !== currentTurn) {
    return [];
  }

  // Gather all candidate moves
  const pseudoLegal = getPseudoLegalMoves(board, position);
  const castling = getCastlingMoves(board, position, castlingRights);
  const enPassant = getEnPassantMoves(board, position, enPassantTarget);
  const promotions = getPromotionMoves(board, position);

  // Build a deduplicated list: promotions replace normal moves to promotion squares
  // First, filter out normal moves that are covered by promotionMoves
  const promotionDestinations = new Set(promotions.map(m => `${m.to.row},${m.to.col}`));
  
  // Filter pseudo-legal moves: remove moves that lead to promotion squares since promotionMoves handle those
  const filteredPseudoLegal = pseudoLegal.filter(m => {
    // If promotion moves exist for this destination, skip the pseudo-legal version
    if (piece.type === 'pawn' && promotionDestinations.has(`${m.to.row},${m.to.col}`)) {
      return false;
    }
    return true;
  });

  // Filter en passant from pseudo-legal (avoid duplicates if moveGeneration includes them)
  const enPassantKeys = new Set(enPassant.map(m => `${m.from.row},${m.from.col},${m.to.row},${m.to.col}`));
  const finalPseudoLegal = filteredPseudoLegal.filter(m => {
    const key = `${m.from.row},${m.from.col},${m.to.row},${m.to.col}`;
    if (m.moveType === 'enPassant' && enPassantKeys.has(key)) {
      return false;
    }
    return true;
  });

  const allCandidates: Move[] = [
    ...finalPseudoLegal,
    ...castling,
    ...enPassant,
    ...promotions,
  ];

  // Deduplicate by move key (from, to, moveType, promotionPiece)
  const seen = new Set<string>();
  const deduped: Move[] = [];
  for (const move of allCandidates) {
    const key = `${move.from.row},${move.from.col},${move.to.row},${move.to.col},${move.moveType},${move.promotionPiece || ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(move);
    }
  }

  // Filter moves that leave own king in check
  const legalMoves = deduped.filter(move => {
    // For castling moves, also check path safety
    if (move.moveType === 'castleKingside' || move.moveType === 'castleQueenside') {
      if (!isCastlingMoveSafe(board, move)) {
        return false;
      }
    }
    return !doesMoveLeavKingInCheck(board, move);
  });

  return legalMoves;
}

export function isMoveLegal(gameState: GameState, move: Move): boolean {
  // Check that the piece at the from position belongs to the current player
  const { currentTurn, board } = gameState;
  const piece = getPieceAt(board, move.from);
  if (!piece) {
    return false;
  }
  if (currentTurn && piece.color !== currentTurn) {
    return false;
  }

  const legalMoves = getLegalMoves(gameState, move.from);
  return legalMoves.some(legalMove => {
    return (
      legalMove.from.row === move.from.row &&
      legalMove.from.col === move.from.col &&
      legalMove.to.row === move.to.row &&
      legalMove.to.col === move.to.col &&
      legalMove.moveType === move.moveType &&
      legalMove.promotionPiece === move.promotionPiece
    );
  });
}

export function getAllLegalMoves(gameState: GameState, color: PieceColor): Move[] {
  const { board } = gameState;
  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === color) {
        const moves = getLegalMoves(gameState, { row, col });
        allMoves.push(...moves);
      }
    }
  }

  return allMoves;
}