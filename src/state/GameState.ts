import { Board, Color, GameStatus, Position, Move, CastlingRights } from '../types';
import { createInitialBoard } from '../board/createInitialBoard';
import { applyMove } from '../board/applyMove';
import { findKing } from '../detection/findKing';
import { updateCastlingRights } from './updateCastlingRights';
import { updateEnPassantTarget } from './updateEnPassantTarget';
import { getLegalMoves } from '../moves/getLegalMoves';
import { detectCheckmate } from '../detection/detectCheckmate';
import { detectStalemate } from '../detection/detectStalemate';
import { isKingInCheck } from '../detection/isKingInCheck';

export class GameState {
  board: Board;
  currentTurn: Color;
  castlingRights: CastlingRights;
  enPassantTarget: Position | null;
  status: GameStatus;
  checkedKingPos: Position | null;

  constructor() {
    this.board = createInitialBoard();
    this.currentTurn = 'white';
    this.castlingRights = {
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    };
    this.enPassantTarget = null;
    this.status = 'playing';
    this.checkedKingPos = null;
  }

  makeMove(from: Position, to: Position): boolean {
    if (this.status === 'checkmate' || this.status === 'stalemate') {
      return false;
    }

    // Check that the piece at 'from' belongs to the current player
    const piece = this.board[from.row][from.col];
    if (!piece || piece.color !== this.currentTurn) {
      return false;
    }

    let legalMoves: Move[];
    try {
      legalMoves = getLegalMoves(
        this.board,
        from,
        this.enPassantTarget,
        this.castlingRights
      );
    } catch (err) {
      console.error('Error getting legal moves:', err);
      return false;
    }

    const matchingMove = legalMoves.find(
      (move) => move.to.row === to.row && move.to.col === to.col
    );

    if (!matchingMove) {
      return false;
    }

    let newBoard: Board;
    try {
      newBoard = applyMove(this.board, matchingMove);
    } catch (err) {
      console.error('Error applying move:', err);
      return false;
    }

    let newCastlingRights: CastlingRights;
    try {
      newCastlingRights = updateCastlingRights(
        this.castlingRights,
        matchingMove,
        newBoard
      );
    } catch (err) {
      console.error('Error updating castling rights:', err);
      return false;
    }

    let newEnPassantTarget: Position | null;
    try {
      newEnPassantTarget = updateEnPassantTarget(matchingMove, newBoard);
    } catch (err) {
      console.error('Error updating en passant target:', err);
      return false;
    }

    // If updateEnPassantTarget didn't set it, compute it here for double pawn pushes
    if (newEnPassantTarget === null) {
      if (piece.type === 'pawn') {
        const rowDiff = Math.abs(to.row - from.row);
        if (rowDiff === 2) {
          const epRow = (from.row + to.row) / 2;
          newEnPassantTarget = { row: epRow, col: from.col };
        }
      }
    }

    this.board = newBoard;
    this.castlingRights = newCastlingRights;
    this.enPassantTarget = newEnPassantTarget;
    this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';

    let isCheckmate = false;
    let isStalemate = false;
    let isCheck = false;

    try {
      isCheckmate = detectCheckmate(
        this.board,
        this.currentTurn,
        this.enPassantTarget,
        this.castlingRights
      );
    } catch (err) {
      console.error('Error detecting checkmate:', err);
    }

    try {
      isStalemate = detectStalemate(
        this.board,
        this.currentTurn,
        this.enPassantTarget,
        this.castlingRights
      );
    } catch (err) {
      console.error('Error detecting stalemate:', err);
    }

    try {
      isCheck = isKingInCheck(this.board, this.currentTurn);
    } catch (err) {
      console.error('Error detecting check:', err);
    }

    if (isCheckmate) {
      this.status = 'checkmate';
      try {
        this.checkedKingPos = findKing(this.board, this.currentTurn);
      } catch (err) {
        console.error('Error finding king:', err);
        this.checkedKingPos = null;
      }
    } else if (isStalemate) {
      this.status = 'stalemate';
      this.checkedKingPos = null;
    } else if (isCheck) {
      this.status = 'check';
      try {
        this.checkedKingPos = findKing(this.board, this.currentTurn);
      } catch (err) {
        console.error('Error finding king:', err);
        this.checkedKingPos = null;
      }
    } else {
      this.status = 'playing';
      this.checkedKingPos = null;
    }

    return true;
  }

  getLegalMovesForPosition(pos: Position): Move[] {
    // Check that the piece at 'pos' belongs to the current player
    const piece = this.board[pos.row][pos.col];
    if (!piece || piece.color !== this.currentTurn) {
      return [];
    }

    try {
      return getLegalMoves(
        this.board,
        pos,
        this.enPassantTarget,
        this.castlingRights
      );
    } catch (err) {
      console.error('Error getting legal moves for position:', err);
      return [];
    }
  }
}