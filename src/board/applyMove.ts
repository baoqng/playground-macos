// bloom-deps:

import { GameState, Move, Board, Piece, Color, CastlingRights, Position } from '../types';

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return { ...rights };
}

function moveToAlgebraic(move: Move, piece: Piece, captured: Piece | null | undefined, newBoard: Board): string {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  if (move.isCastling) {
    return move.castlingSide === 'kingside' ? 'O-O' : 'O-O-O';
  }

  const pieceSymbols: Record<string, string> = {
    king: 'K',
    queen: 'Q',
    rook: 'R',
    bishop: 'B',
    knight: 'N',
    pawn: '',
  };

  const fromFile = files[move.from.col];
  const toFile = files[move.to.col];
  const toRank = ranks[move.to.row];
  const symbol = pieceSymbols[piece.type] || '';
  const captureStr = (captured || move.isEnPassant) ? 'x' : '';
  const fromFileForPawn = piece.type === 'pawn' && (captured || move.isEnPassant) ? fromFile : '';

  let notation = '';
  if (piece.type === 'pawn') {
    notation = `${fromFileForPawn}${captureStr}${toFile}${toRank}`;
  } else {
    notation = `${symbol}${captureStr}${toFile}${toRank}`;
  }

  if (move.isPromotion && move.promotionPiece) {
    const promSymbols: Record<string, string> = {
      queen: 'Q', rook: 'R', bishop: 'B', knight: 'N',
    };
    notation += `=${promSymbols[move.promotionPiece] || 'Q'}`;
  }

  return notation;
}

function boardToFen(board: Board, currentTurn: Color, castlingRights: CastlingRights, enPassantTarget: Position | null): string {
  const pieceToFen: Record<string, string> = {
    'white_king': 'K', 'white_queen': 'Q', 'white_rook': 'R',
    'white_bishop': 'B', 'white_knight': 'N', 'white_pawn': 'P',
    'black_king': 'k', 'black_queen': 'q', 'black_rook': 'r',
    'black_bishop': 'b', 'black_knight': 'n', 'black_pawn': 'p',
  };

  let fen = '';
  for (let row = 0; row < 8; row++) {
    let empty = 0;
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece === null) {
        empty++;
      } else {
        if (empty > 0) {
          fen += empty;
          empty = 0;
        }
        fen += pieceToFen[`${piece.color}_${piece.type}`] || '?';
      }
    }
    if (empty > 0) fen += empty;
    if (row < 7) fen += '/';
  }

  const turn = currentTurn === 'white' ? 'w' : 'b';

  let castling = '';
  if (castlingRights.whiteKingside) castling += 'K';
  if (castlingRights.whiteQueenside) castling += 'Q';
  if (castlingRights.blackKingside) castling += 'k';
  if (castlingRights.blackQueenside) castling += 'q';
  if (castling === '') castling = '-';

  let ep = '-';
  if (enPassantTarget !== null) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    ep = `${files[enPassantTarget.col]}${ranks[enPassantTarget.row]}`;
  }

  return `${fen} ${turn} ${castling} ${ep}`;
}

export function applyMove(gameState: GameState, move: Move): GameState {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (!move || typeof move !== 'object') {
    throw new TypeError('move must be a valid Move object');
  }
  if (!move.from || typeof move.from.row !== 'number' || typeof move.from.col !== 'number') {
    throw new TypeError('move.from must have valid row and col numbers');
  }
  if (!move.to || typeof move.to.row !== 'number' || typeof move.to.col !== 'number') {
    throw new TypeError('move.to must have valid row and col numbers');
  }
  if (
    move.from.row < 0 || move.from.row > 7 ||
    move.from.col < 0 || move.from.col > 7 ||
    move.to.row < 0 || move.to.row > 7 ||
    move.to.col < 0 || move.to.col > 7
  ) {
    throw new Error('Move positions must be within board bounds (0-7)');
  }

  const newBoard = cloneBoard(gameState.board);
  const newCastlingRights = cloneCastlingRights(gameState.castlingRights);
  const newCapturedPieces = [...gameState.capturedPieces];

  const movingPiece = newBoard[move.from.row][move.from.col];
  if (movingPiece === null || movingPiece === undefined) {
    throw new Error('No piece at the source position');
  }

  let capturedPiece: Piece | null = null;

  // Handle en passant capture
  if (move.isEnPassant) {
    const capturedPawnRow = movingPiece.color === 'white' ? move.to.row + 1 : move.to.row - 1;
    const epPawn = newBoard[capturedPawnRow][move.to.col];
    if (epPawn !== null && epPawn !== undefined) {
      capturedPiece = { ...epPawn };
      newCapturedPieces.push(capturedPiece);
    }
    newBoard[capturedPawnRow][move.to.col] = null;
  } else {
    // Regular capture
    const targetPiece = newBoard[move.to.row][move.to.col];
    if (targetPiece !== null && targetPiece !== undefined) {
      capturedPiece = { ...targetPiece };
      newCapturedPieces.push(capturedPiece);
    }
  }

  // Move the piece
  newBoard[move.to.row][move.to.col] = { ...movingPiece };
  newBoard[move.from.row][move.from.col] = null;

  // Handle promotion
  if (move.isPromotion) {
    const promotionType = move.promotionPiece ?? 'queen';
    newBoard[move.to.row][move.to.col] = {
      type: promotionType,
      color: movingPiece.color,
    };
  }

  // Handle castling rook movement
  if (move.isCastling) {
    if (move.castlingSide === 'kingside') {
      // King moves from col 4 to col 6; rook moves from col 7 to col 5
      const rookRow = movingPiece.color === 'white' ? 7 : 0;
      const rook = newBoard[rookRow][7];
      if (rook !== null && rook !== undefined) {
        newBoard[rookRow][5] = { ...rook };
        newBoard[rookRow][7] = null;
      }
    } else if (move.castlingSide === 'queenside') {
      // King moves from col 4 to col 2; rook moves from col 0 to col 3
      const rookRow = movingPiece.color === 'white' ? 7 : 0;
      const rook = newBoard[rookRow][0];
      if (rook !== null && rook !== undefined) {
        newBoard[rookRow][3] = { ...rook };
        newBoard[rookRow][0] = null;
      }
    }
  }

  // Update castling rights
  if (movingPiece.type === 'king') {
    if (movingPiece.color === 'white') {
      newCastlingRights.whiteKingside = false;
      newCastlingRights.whiteQueenside = false;
    } else {
      newCastlingRights.blackKingside = false;
      newCastlingRights.blackQueenside = false;
    }
  }

  if (movingPiece.type === 'rook') {
    if (movingPiece.color === 'white') {
      if (move.from.row === 7 && move.from.col === 7) {
        newCastlingRights.whiteKingside = false;
      }
      if (move.from.row === 7 && move.from.col === 0) {
        newCastlingRights.whiteQueenside = false;
      }
    } else {
      if (move.from.row === 0 && move.from.col === 7) {
        newCastlingRights.blackKingside = false;
      }
      if (move.from.row === 0 && move.from.col === 0) {
        newCastlingRights.blackQueenside = false;
      }
    }
  }

  // If a rook is captured, remove castling rights for that side
  if (capturedPiece !== null && capturedPiece.type === 'rook') {
    if (capturedPiece.color === 'white') {
      if (move.to.row === 7 && move.to.col === 7) {
        newCastlingRights.whiteKingside = false;
      }
      if (move.to.row === 7 && move.to.col === 0) {
        newCastlingRights.whiteQueenside = false;
      }
    } else {
      if (move.to.row === 0 && move.to.col === 7) {
        newCastlingRights.blackKingside = false;
      }
      if (move.to.row === 0 && move.to.col === 0) {
        newCastlingRights.blackQueenside = false;
      }
    }
  }

  // Determine new en passant target
  let newEnPassantTarget: Position | null = null;
  if (move.isDoublePawnPush && movingPiece.type === 'pawn') {
    // The en passant target is the square the pawn passed through
    const epRow = movingPiece.color === 'white' ? move.to.row + 1 : move.to.row - 1;
    newEnPassantTarget = { row: epRow, col: move.to.col };
  } else if (movingPiece.type === 'pawn') {
    // Check if this was a double push even if not explicitly flagged
    const rowDiff = Math.abs(move.to.row - move.from.row);
    if (rowDiff === 2) {
      const epRow = movingPiece.color === 'white' ? move.to.row + 1 : move.to.row - 1;
      newEnPassantTarget = { row: epRow, col: move.to.col };
    }
  }

  // Update half-move clock
  let newHalfMoveClock = gameState.halfMoveClock + 1;
  if (movingPiece.type === 'pawn' || capturedPiece !== null) {
    newHalfMoveClock = 0;
  }

  // Update full move number
  const newFullMoveNumber =
    gameState.currentTurn === 'black'
      ? gameState.fullMoveNumber + 1
      : gameState.fullMoveNumber;

  // Toggle turn
  const newTurn: Color = gameState.currentTurn === 'white' ? 'black' : 'white';

  // Build algebraic notation for move history
  const notation = moveToAlgebraic(move, movingPiece, capturedPiece, newBoard);
  const newMoveHistory = [...gameState.moveHistory, notation];

  // Build position FEN for threefold repetition detection
  const positionFen = boardToFen(newBoard, newTurn, newCastlingRights, newEnPassantTarget);
  const newPositionHistory = [...(gameState.positionHistory ?? []), positionFen];

  return {
    board: newBoard,
    currentTurn: newTurn,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    capturedPieces: newCapturedPieces,
    moveHistory: newMoveHistory,
    halfMoveClock: newHalfMoveClock,
    fullMoveNumber: newFullMoveNumber,
    positionHistory: newPositionHistory,
  };
}