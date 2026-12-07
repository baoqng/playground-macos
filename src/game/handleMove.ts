// bloom-deps:
import { GameState, Position, Move } from '../types';
import { isMoveLegal } from '../moves/isMoveLegal';
import { applyMove } from './applyMove';
import { updateGameStatus } from './updateGameStatus';

export function handleMove(gameState: GameState, from: Position, to: Position): GameState | null {
  try {
    // If game is frozen (checkmate or stalemate), return null
    if (gameState.status === 'checkmate' || gameState.status === 'stalemate') {
      return null;
    }

    // Get the piece at the from position
    const piece = gameState.board[from.row]?.[from.col];

    // If there's no piece at the from position, return null
    if (!piece) {
      return null;
    }

    // Ensure the piece belongs to the current player
    if (piece.color !== gameState.currentTurn) {
      return null;
    }

    // Build the move object
    const move: Move = {
      from,
      to,
    };

    // Check for pawn promotion (pawn reaching the opposite end)
    if (piece.type === 'pawn') {
      const promotionRow = piece.color === 'white' ? 0 : 7;
      if (to.row === promotionRow) {
        move.promotion = 'queen';
      }

      // Detect en passant: pawn moves diagonally to an empty square matching enPassantTarget
      if (
        gameState.enPassantTarget &&
        to.row === gameState.enPassantTarget.row &&
        to.col === gameState.enPassantTarget.col &&
        !gameState.board[to.row][to.col]
      ) {
        move.isEnPassant = true;
      }
    }

    // Detect castling: king moves two squares horizontally
    if (piece.type === 'king' && Math.abs(to.col - from.col) === 2) {
      move.isCastling = true;
    }

    // Check if the move is legal
    const legal = isMoveLegal(
      gameState.board,
      move,
      gameState.enPassantTarget,
      gameState.castlingRights,
      gameState.currentTurn
    );

    if (!legal) {
      return null;
    }

    // Apply the move to get a new game state
    const newGameState = applyMove(gameState, move);

    // Update game status (check, checkmate, stalemate, playing)
    const updatedGameState = updateGameStatus(newGameState);

    return updatedGameState;
  } catch {
    return null;
  }
}