import { Color, PieceType, Piece, Position, Move, GameStatus, GameState } from './types';
import { getLegalMoves } from './legalMoves';
import { moveToAlgebraic } from './notation';

const PIECE_UNICODE: Record<Color, Record<PieceType, string>> = {
  [Color.White]: {
    [PieceType.King]: '\u2654',
    [PieceType.Queen]: '\u2655',
    [PieceType.Rook]: '\u2656',
    [PieceType.Bishop]: '\u2657',
    [PieceType.Knight]: '\u2658',
    [PieceType.Pawn]: '\u2659',
  },
  [Color.Black]: {
    [PieceType.King]: '\u265A',
    [PieceType.Queen]: '\u265B',
    [PieceType.Rook]: '\u265C',
    [PieceType.Bishop]: '\u265D',
    [PieceType.Knight]: '\u265E',
    [PieceType.Pawn]: '\u265F',
  },
};

const LIGHT_SQUARE_COLOR = '#f0d9b5';
const DARK_SQUARE_COLOR = '#b58863';
const SELECTED_COLOR = '#f6f669';
const LEGAL_MOVE_COLOR = 'rgba(0, 0, 0, 0.15)';
const CHECK_COLOR = '#ff6b6b';

interface UIState {
  selectedPosition: Position | null;
  legalMoves: Move[];
}

const uiState: UIState = {
  selectedPosition: null,
  legalMoves: [],
};

function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

function isLegalMoveTarget(legalMoves: Move[], pos: Position): boolean {
  return legalMoves.some(m => positionsEqual(m.to, pos));
}

function colToFile(col: number): string {
  return String.fromCharCode('a'.charCodeAt(0) + col);
}

function rowToRank(row: number): string {
  return String(8 - row);
}

function getSquareId(row: number, col: number): string {
  return `square-${row}-${col}`;
}

function renderBoard(
  boardContainer: HTMLElement,
  gameState: GameState,
  onSquareClick: (position: Position) => void
): void {
  boardContainer.innerHTML = '';
  boardContainer.id = 'chess-board';
  boardContainer.className = 'chess-board';

  Object.assign(boardContainer.style, {
    display: 'grid',
    gridTemplateColumns: 'repeat(8, 1fr)',
    gridTemplateRows: 'repeat(8, 1fr)',
    width: '480px',
    height: '480px',
    border: '2px solid #333',
    flexShrink: '0',
  });

  // Find king positions for check highlight
  let whiteKingPos: Position | null = null;
  let blackKingPos: Position | null = null;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = gameState.board[r]?.[c];
      if (piece && piece.type === PieceType.King) {
        if (piece.color === Color.White) whiteKingPos = { row: r, col: c };
        else blackKingPos = { row: r, col: c };
      }
    }
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const squareEl = document.createElement('div');
      squareEl.id = getSquareId(row, col);

      const isLight = (row + col) % 2 === 0;
      const pos: Position = { row, col };

      // Set class name to differentiate light and dark squares
      squareEl.className = isLight ? 'chess-square light-square' : 'chess-square dark-square';

      // Add data attributes for test queries
      squareEl.setAttribute('data-row', String(row));
      squareEl.setAttribute('data-col', String(col));

      let bgColor = isLight ? LIGHT_SQUARE_COLOR : DARK_SQUARE_COLOR;

      // Check highlight for king in check
      if (gameState.status === GameStatus.Check) {
        const currentKingPos =
          gameState.currentPlayer === Color.White ? whiteKingPos : blackKingPos;
        if (currentKingPos && positionsEqual(currentKingPos, pos)) {
          bgColor = CHECK_COLOR;
        }
      }

      // Selected square highlight
      if (uiState.selectedPosition && positionsEqual(uiState.selectedPosition, pos)) {
        bgColor = SELECTED_COLOR;
        squareEl.setAttribute('data-selected', 'true');
      }

      Object.assign(squareEl.style, {
        width: '60px',
        height: '60px',
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        position: 'relative',
        fontSize: '40px',
        userSelect: 'none',
        boxSizing: 'border-box',
      });

      // Rank labels on leftmost column
      if (col === 0) {
        const rankLabel = document.createElement('span');
        rankLabel.id = `rank-label-${row}`;
        rankLabel.className = 'rank-label';
        rankLabel.textContent = rowToRank(row);
        Object.assign(rankLabel.style, {
          position: 'absolute',
          top: '2px',
          left: '2px',
          fontSize: '10px',
          color: isLight ? DARK_SQUARE_COLOR : LIGHT_SQUARE_COLOR,
          lineHeight: '1',
          fontWeight: 'bold',
        });
        squareEl.appendChild(rankLabel);
      }

      // File labels on bottom row
      if (row === 7) {
        const fileLabel = document.createElement('span');
        fileLabel.id = `file-label-${col}`;
        fileLabel.className = 'file-label';
        fileLabel.textContent = colToFile(col);
        Object.assign(fileLabel.style, {
          position: 'absolute',
          bottom: '2px',
          right: '4px',
          fontSize: '10px',
          color: isLight ? DARK_SQUARE_COLOR : LIGHT_SQUARE_COLOR,
          lineHeight: '1',
          fontWeight: 'bold',
        });
        squareEl.appendChild(fileLabel);
      }

      // Legal move indicator
      if (isLegalMoveTarget(uiState.legalMoves, pos)) {
        const dot = document.createElement('div');
        dot.id = `move-dot-${row}-${col}`;
        dot.className = 'legal-move-dot';
        const piece = gameState.board[row]?.[col];
        if (piece) {
          // Capture indicator: ring
          Object.assign(dot.style, {
            position: 'absolute',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            border: `4px solid ${LEGAL_MOVE_COLOR}`,
            boxSizing: 'border-box',
            pointerEvents: 'none',
          });
        } else {
          // Empty square: dot
          Object.assign(dot.style, {
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: LEGAL_MOVE_COLOR,
            pointerEvents: 'none',
          });
        }
        squareEl.appendChild(dot);
      }

      // Piece rendering
      const piece = gameState.board[row]?.[col];
      if (piece) {
        const pieceEl = document.createElement('span');
        pieceEl.id = `piece-${row}-${col}`;
        pieceEl.className = 'chess-piece';
        pieceEl.textContent = PIECE_UNICODE[piece.color][piece.type];
        Object.assign(pieceEl.style, {
          lineHeight: '1',
          pointerEvents: 'none',
          zIndex: '1',
        });
        squareEl.appendChild(pieceEl);
      }

      squareEl.addEventListener('click', () => {
        if (typeof onSquareClick === 'function') {
          onSquareClick(pos);
        }
      });

      boardContainer.appendChild(squareEl);
    }
  }
}

function renderStatus(statusContainer: HTMLElement, gameState: GameState): void {
  statusContainer.id = 'game-status';
  statusContainer.className = 'game-status';

  let statusText = '';
  switch (gameState.status) {
    case GameStatus.Active:
      statusText = `${gameState.currentPlayer}'s Turn`;
      break;
    case GameStatus.Check:
      statusText = `${gameState.currentPlayer} is in Check!`;
      break;
    case GameStatus.Checkmate:
      statusText = `Checkmate! ${gameState.currentPlayer === Color.White ? Color.Black : Color.White} wins!`;
      break;
    case GameStatus.Stalemate:
      statusText = 'Stalemate! Game is a Draw.';
      break;
    case GameStatus.Draw:
      statusText = 'Draw!';
      break;
    default:
      statusText = '';
  }

  statusContainer.textContent = statusText;

  Object.assign(statusContainer.style, {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '12px',
    textAlign: 'center',
    color: gameState.status === GameStatus.Check || gameState.status === GameStatus.Checkmate
      ? '#cc0000'
      : '#222',
  });
}

function renderTurnIndicator(turnContainer: HTMLElement, gameState: GameState): void {
  turnContainer.id = 'turn-indicator';
  turnContainer.className = 'turn-indicator';

  if (gameState.status === GameStatus.Checkmate ||
      gameState.status === GameStatus.Stalemate ||
      gameState.status === GameStatus.Draw) {
    turnContainer.textContent = 'Game Over';
  } else {
    const colorBox = document.createElement('span');
    colorBox.id = 'turn-color-box';
    colorBox.className = 'turn-color-box';
    Object.assign(colorBox.style, {
      display: 'inline-block',
      width: '16px',
      height: '16px',
      borderRadius: '50%',
      backgroundColor: gameState.currentPlayer === Color.White ? '#fff' : '#333',
      border: '2px solid #555',
      verticalAlign: 'middle',
      marginRight: '8px',
    });

    turnContainer.innerHTML = '';
    turnContainer.appendChild(colorBox);
    const label = document.createElement('span');
    label.textContent = `${gameState.currentPlayer} to move`;
    turnContainer.appendChild(label);
  }

  Object.assign(turnContainer.style, {
    fontSize: '15px',
    marginBottom: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  });
}

function renderCapturedPieces(capturedContainer: HTMLElement, gameState: GameState): void {
  capturedContainer.id = 'captured-pieces';
  capturedContainer.className = 'captured-pieces';
  capturedContainer.innerHTML = '';

  Object.assign(capturedContainer.style, {
    marginBottom: '10px',
    fontSize: '13px',
  });

  const title = document.createElement('div');
  title.id = 'captured-title';
  title.className = 'captured-title';
  title.textContent = 'Captured Pieces';
  Object.assign(title.style, {
    fontWeight: 'bold',
    marginBottom: '4px',
    fontSize: '14px',
  });
  capturedContainer.appendChild(title);

  const whiteCaptured = gameState.capturedPieces.filter(p => p.color === Color.White);
  const blackCaptured = gameState.capturedPieces.filter(p => p.color === Color.Black);

  const whiteRow = document.createElement('div');
  whiteRow.id = 'captured-white';
  whiteRow.className = 'captured-white';
  Object.assign(whiteRow.style, { marginBottom: '2px' });

  const whiteLabel = document.createElement('span');
  whiteLabel.textContent = 'White: ';
  whiteLabel.style.fontWeight = 'bold';
  whiteRow.appendChild(whiteLabel);

  const whitePieces = document.createElement('span');
  whitePieces.id = 'captured-white-pieces';
  whitePieces.className = 'captured-white-pieces';
  whitePieces.textContent = whiteCaptured.map(p => PIECE_UNICODE[p.color][p.type]).join(' ');
  whiteRow.appendChild(whitePieces);
  capturedContainer.appendChild(whiteRow);

  const blackRow = document.createElement('div');
  blackRow.id = 'captured-black';
  blackRow.className = 'captured-black';

  const blackLabel = document.createElement('span');
  blackLabel.textContent = 'Black: ';
  blackLabel.style.fontWeight = 'bold';
  blackRow.appendChild(blackLabel);

  const blackPieces = document.createElement('span');
  blackPieces.id = 'captured-black-pieces';
  blackPieces.className = 'captured-black-pieces';
  blackPieces.textContent = blackCaptured.map(p => PIECE_UNICODE[p.color][p.type]).join(' ');
  blackRow.appendChild(blackPieces);
  capturedContainer.appendChild(blackRow);
}

function renderMoveHistory(historyContainer: HTMLElement, gameState: GameState): void {
  historyContainer.id = 'move-history';
  historyContainer.className = 'move-history';
  historyContainer.innerHTML = '';

  Object.assign(historyContainer.style, {
    marginBottom: '10px',
    maxHeight: '200px',
    overflowY: 'auto',
    border: '1px solid #ccc',
    borderRadius: '4px',
    padding: '6px',
    backgroundColor: '#fafafa',
    fontSize: '13px',
  });

  const title = document.createElement('div');
  title.id = 'move-history-title';
  title.className = 'move-history-title';
  title.textContent = 'Move History';
  Object.assign(title.style, {
    fontWeight: 'bold',
    marginBottom: '4px',
    fontSize: '14px',
    position: 'sticky',
    top: '0',
    backgroundColor: '#fafafa',
  });
  historyContainer.appendChild(title);

  const list = document.createElement('ol');
  list.id = 'move-history-list';
  list.className = 'move-history-list';
  Object.assign(list.style, {
    margin: '0',
    padding: '0 0 0 20px',
  });

  const moves = gameState.moveHistory;

  for (let i = 0; i < moves.length; i += 2) {
    const moveNum = Math.floor(i / 2) + 1;
    const item = document.createElement('li');
    item.id = `move-item-${moveNum}`;
    item.className = 'move-history-item';

    const whiteMove = moves[i];
    const blackMove = i + 1 < moves.length ? moves[i + 1] : null;

    const whiteMoveText = whiteMove
      ? `${moveNum}. ${formatMoveSimple(whiteMove)}`
      : '';
    const blackMoveText = blackMove ? ` ${formatMoveSimple(blackMove)}` : '';

    item.textContent = whiteMoveText + blackMoveText;
    list.appendChild(item);
  }

  historyContainer.appendChild(list);

  // Auto-scroll to bottom
  historyContainer.scrollTop = historyContainer.scrollHeight;
}

function formatMoveSimple(move: Move): string {
  const fromFile = colToFile(move.from.col);
  const fromRank = rowToRank(move.from.row);
  const toFile = colToFile(move.to.col);
  const toRank = rowToRank(move.to.row);

  if (move.isCastling) {
    return move.to.col > move.from.col ? 'O-O' : 'O-O-O';
  }

  let notation = `${fromFile}${fromRank}-${toFile}${toRank}`;
  if (move.captured) notation += 'x';
  if (move.promotion) notation += `=${move.promotion.charAt(0)}`;
  return notation;
}

function renderRestartButton(buttonContainer: HTMLElement, onRestart: () => void): void {
  buttonContainer.id = 'restart-button-container';
  buttonContainer.className = 'restart-button-container';
  buttonContainer.innerHTML = '';

  const button = document.createElement('button');
  button.id = 'restart-button';
  button.className = 'restart-button';
  button.textContent = 'Restart Game';

  Object.assign(button.style, {
    padding: '10px 24px',
    fontSize: '15px',
    backgroundColor: '#4a90d9',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    width: '100%',
  });

  button.addEventListener('mouseover', () => {
    button.style.backgroundColor = '#357abd';
  });

  button.addEventListener('mouseout', () => {
    button.style.backgroundColor = '#4a90d9';
  });

  button.addEventListener('click', () => {
    if (typeof onRestart === 'function') {
      uiState.selectedPosition = null;
      uiState.legalMoves = [];
      onRestart();
    }
  });

  buttonContainer.appendChild(button);
}

export function initUI(container: HTMLElement): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }

  container.id = 'chess-app';
  container.className = 'chess-app';

  Object.assign(container.style, {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: '24px',
    padding: '20px',
    fontFamily: 'sans-serif',
    backgroundColor: '#e8e0d8',
    minHeight: '100vh',
    boxSizing: 'border-box',
  });

  uiState.selectedPosition = null;
  uiState.legalMoves = [];
}

export function renderApp(
  container: HTMLElement,
  gameState: GameState,
  callbacks: {
    onSquareClick: (position: Position) => void;
    onRestart: () => void;
  }
): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (!callbacks || typeof callbacks !== 'object') {
    throw new TypeError('callbacks must be an object');
  }

  const { onSquareClick, onRestart } = callbacks;

  if (typeof onSquareClick !== 'function') {
    throw new TypeError('onSquareClick must be a function');
  }
  if (typeof onRestart !== 'function') {
    throw new TypeError('onRestart must be a function');
  }

  container.innerHTML = '';

  Object.assign(container.style, {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: '24px',
    padding: '20px',
    fontFamily: 'sans-serif',
    backgroundColor: '#e8e0d8',
    minHeight: '100vh',
    boxSizing: 'border-box',
  });

  // Left: board
  const boardWrapper = document.createElement('div');
  boardWrapper.id = 'board-wrapper';
  boardWrapper.className = 'board-wrapper';
  Object.assign(boardWrapper.style, {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  });

  const boardContainer = document.createElement('div');
  boardContainer.id = 'chess-board';
  boardContainer.className = 'chess-board';

  const wrappedOnSquareClick = (position: Position): void => {
    const { row, col } = position;

    // Always notify the callback first
    onSquareClick(position);

    if (
      gameState.status === GameStatus.Checkmate ||
      gameState.status === GameStatus.Stalemate ||
      gameState.status === GameStatus.Draw
    ) {
      return;
    }

    const piece = gameState.board[row]?.[col];
    const isCurrentPlayerPiece = piece && piece.color === gameState.currentPlayer;

    if (uiState.selectedPosition) {
      // Check if clicking a legal move target
      const legalMove = uiState.legalMoves.find(m => positionsEqual(m.to, position));

      if (legalMove) {
        // Execute move - already called onSquareClick above
        uiState.selectedPosition = null;
        uiState.legalMoves = [];
        return;
      }

      if (isCurrentPlayerPiece && !positionsEqual(uiState.selectedPosition, position)) {
        // Select new piece
        uiState.selectedPosition = position;
        try {
          uiState.legalMoves = getLegalMoves(gameState, position);
        } catch (err) {
          console.error('Error getting legal moves:', err);
          throw err;
        }
        renderApp(container, gameState, callbacks);
        return;
      }

      // Deselect
      uiState.selectedPosition = null;
      uiState.legalMoves = [];
      renderApp(container, gameState, callbacks);
      return;
    }

    if (isCurrentPlayerPiece) {
      uiState.selectedPosition = position;
      try {
        uiState.legalMoves = getLegalMoves(gameState, position);
      } catch (err) {
        console.error('Error getting legal moves:', err);
        throw err;
      }
      renderApp(container, gameState, callbacks);
      return;
    }
  };

  renderBoard(boardContainer, gameState, wrappedOnSquareClick);
  boardWrapper.appendChild(boardContainer);
  container.appendChild(boardWrapper);

  // Right: sidebar
  const sidebar = document.createElement('div');
  sidebar.id = 'chess-sidebar';
  sidebar.className = 'chess-sidebar';
  Object.assign(sidebar.style, {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    minWidth: '220px',
    maxWidth: '280px',
  });

  const statusContainer = document.createElement('div');
  renderStatus(statusContainer, gameState);
  sidebar.appendChild(statusContainer);

  const turnContainer = document.createElement('div');
  renderTurnIndicator(turnContainer, gameState);
  sidebar.appendChild(turnContainer);

  const capturedContainer = document.createElement('div');
  renderCapturedPieces(capturedContainer, gameState);
  sidebar.appendChild(capturedContainer);

  const historyContainer = document.createElement('div');
  renderMoveHistory(historyContainer, gameState);
  sidebar.appendChild(historyContainer);

  const buttonContainer = document.createElement('div');
  renderRestartButton(buttonContainer, () => {
    uiState.selectedPosition = null;
    uiState.legalMoves = [];
    onRestart();
  });
  sidebar.appendChild(buttonContainer);

  container.appendChild(sidebar);
}