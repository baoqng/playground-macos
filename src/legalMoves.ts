// bloom-deps:
import { GameState, Move, Position, GameStatus, Board, Color, Piece, PieceType } from './types';
import { getPseudoLegalMoves } from './moveGeneration';
import { isKingInCheck, findKingPosition, isSquareAttacked } from './checkDetection';
import { getCastlingMoves, getEnPassantMoves } from './specialMoves';

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);
  const { from, to } = move;

  const piece = newBoard[from.row][from.col];
  if (!piece) return newBoard;

  // Handle en passant capture
  if (move.isEnPassant) {
    newBoard[from.row][to.col] = null;
  }

  // Handle castling: move the rook
  if (move.isCastling) {
    const rookFromCol = to.col > from.col ? 7 : 0;
    const rookToCol = to.col > from.col ? to.col - 1 : to.col + 1;
    const rook = newBoard[from.row][rookFromCol];
    newBoard[from.row][rookToCol] = rook;
    newBoard[from.row][rookFromCol] = null;
  }

  // Handle promotion
  const movedPiece: Piece = move.promotion
    ? { type: move.promotion, color: piece.color }
    : { ...piece };

  newBoard[to.row][to.col] = movedPiece;
  newBoard[from.row][from.col] = null;

  return newBoard;
}

function doesMoveLeavKingInCheck(gameState: GameState, move: Move): boolean {
  const piece = gameState.board[move.from.row]?.[move.from.col];
  if (!piece) return true;

  const simulatedBoard = applyMoveToBoard(gameState.board, move);
  const kingInCheck = isKingInCheck(simulatedBoard, piece.color);

  // If king not found after simulated move, return false (safe per contract)
  if (!kingInCheck && !findKingPositionSafe(simulatedBoard, piece.color)) {
    return false;
  }

  return kingInCheck;
}

function findKingPositionSafe(board: Board, color: Color): Position | null {
  try {
    return findKingPosition(board, color);
  } catch {
    return null;
  }
}

export function getLegalMoves(gameState: GameState, position: Position): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be an object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be an object');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position must have numeric row and col');
  }

  const { board, activeColor } = gameState;

  const piece = board[position.row]?.[position.col];
  if (!piece) return [];

  // Guard: reject moves where piece color !== currentTurn
  if (piece.color !== activeColor) return [];

  // Get pseudo-legal destination squares
  const pseudoLegalDestinations = getPseudoLegalMoves(board, position);

  // Build Move objects from pseudo-legal destinations
  const pseudoLegalMoves: Move[] = pseudoLegalDestinations.map(to => {
    const isPromotion =
      piece.type === 'pawn' &&
      ((piece.color === 'white' && to.row === 0) ||
        (piece.color === 'black' && to.row === 7));

    return {
      from: { ...position },
      to: { ...to },
      promotion: isPromotion ? 'queen' : undefined,
    };
  });

  // Get en passant moves
  const enPassantMoves: Move[] = getEnPassantMoves(board, position, gameState.enPassantTarget);

  // Get castling moves (only relevant for king)
  const castlingMoves: Move[] = piece.type === 'king' ? getCastlingMoves(gameState) : [];

  // Combine all moves
  const allMoves: Move[] = [...pseudoLegalMoves, ...enPassantMoves, ...castlingMoves];

  // Filter out duplicates that may arise between pseudo-legal and special moves
  // (en passant might overlap if pseudo-legal included it, deduplicate by from/to/flags)
  const seen = new Set<string>();
  const uniqueMoves: Move[] = [];
  for (const move of allMoves) {
    const key = `${move.from.row},${move.from.col}-${move.to.row},${move.to.col}-${move.isEnPassant ?? false}-${move.isCastling ?? false}-${move.promotion ?? ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueMoves.push(move);
    }
  }

  // Filter moves that leave own king in check
  const legalMoves = uniqueMoves.filter(move => !doesMoveLeavKingInCheck(gameState, move));

  return legalMoves;
}

export function getGameStatus(gameState: GameState): GameStatus {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be an object');
  }

  const { board, activeColor } = gameState;

  // Check if active player has any legal moves
  let hasAnyLegalMove = false;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row]?.[col];
      if (!piece || piece.color !== activeColor) continue;

      const moves = getLegalMoves(gameState, { row, col });
      if (moves.length > 0) {
        hasAnyLegalMove = true;
        break;
      }
    }
    if (hasAnyLegalMove) break;
  }

  if (hasAnyLegalMove) {
    return 'playing';
  }

  // No legal moves — check if king is in check
  const kingInCheck = isKingInCheck(board, activeColor);

  if (kingInCheck) {
    return 'checkmate';
  } else {
    return 'stalemate';
  }
}