// bloom-deps:
import { Color, PieceType, Position, Piece, Board, Move, GameState } from './types';
import { createInitialGameState } from './board';
import { getAllLegalMoves } from './checkDetection';
import { applyMove, getGameStatus } from './gameLogic';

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

function getPieceSymbol(piece: Piece): string {
  if (
    typeof PIECE_UNICODE[piece.color] !== 'undefined' &&
    typeof PIECE_UNICODE[piece.color][piece.type] !== 'undefined'
  ) {
    return PIECE_UNICODE[piece.color][piece.type];
  }
  return '';
}

function injectStyles(): void {
  const styleId = 'chess-ui-styles';
  if (document.getElementById(styleId)) return;

  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .chess-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: Arial, sans-serif;
      user-select: none;
    }
    .chess-status {
      margin-bottom: 12px;
      padding: 8px 16px;
      font-size: 16px;
      font-weight: bold;
      border-radius: 6px;
      background: #f0f0f0;
      color: #333;
      min-width: 300px;
      text-align: center;
    }
    .chess-status.check {
      background: #ffe0b2;
      color: #e65100;
    }
    .chess-status.checkmate {
      background: #ffcdd2;
      color: #b71c1c;
    }
    .chess-status.stalemate {
      background: #e0e0e0;
      color: #424242;
    }
    .chess-board-wrapper {
      display: inline-block;
      border: 2px solid #5d4037;
      border-radius: 4px;
    }
    .chess-board table {
      border-collapse: collapse;
    }
    .chess-board td {
      width: 64px;
      height: 64px;
      text-align: center;
      vertical-align: middle;
      font-size: 40px;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
    }
    .chess-board td.light {
      background-color: #f0d9b5;
    }
    .chess-board td.dark {
      background-color: #b58863;
    }
    .chess-board td.selected {
      background-color: #7fc97f !important;
    }
    .chess-board td.valid-move {
      cursor: pointer;
    }
    .chess-board td.valid-capture {
      cursor: pointer;
    }
    .chess-board td.in-check {
      background-color: #ff4444 !important;
    }
    .chess-board td .piece {
      z-index: 1;
      line-height: 1;
      pointer-events: none;
    }
    .chess-board td .piece.white {
      color: #fff;
      text-shadow: 0 0 2px #000, 0 0 2px #000, 0 0 2px #000;
    }
    .chess-board td .piece.black {
      color: #1a1a1a;
      text-shadow: 0 0 1px rgba(255,255,255,0.4);
    }
    .chess-controls {
      margin-top: 12px;
      display: flex;
      gap: 8px;
    }
    .chess-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      background: #5d4037;
      color: white;
      cursor: pointer;
      font-size: 14px;
    }
    .chess-btn:hover {
      background: #4e342e;
    }
  `;
  document.head.appendChild(style);
}

interface UIState {
  gameState: GameState;
  selectedPosition: Position | null;
  legalMovesForSelected: Move[];
}

const uiStateMap = new WeakMap<HTMLElement, UIState>();

export function initUI(container: HTMLElement, state: GameState): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }

  injectStyles();

  container.id = container.id || 'chess-app-container';
  container.className = container.className || 'chess-app-root';
  container.innerHTML = '';

  const wrapper = document.createElement('div');
  wrapper.id = 'chess-ui-wrapper';
  wrapper.className = 'chess-container';
  container.appendChild(wrapper);

  const uiState: UIState = {
    gameState: state,
    selectedPosition: null,
    legalMovesForSelected: [],
  };
  uiStateMap.set(container, uiState);

  const statusEl = document.createElement('div');
  statusEl.id = 'chess-status';
  statusEl.className = 'chess-status';
  wrapper.appendChild(statusEl);

  const boardWrapper = document.createElement('div');
  boardWrapper.id = 'chess-board-wrapper';
  boardWrapper.className = 'chess-board-wrapper';
  wrapper.appendChild(boardWrapper);

  const boardEl = document.createElement('div');
  boardEl.id = 'chess-board';
  boardEl.className = 'chess-board';
  boardWrapper.appendChild(boardEl);

  const controlsEl = document.createElement('div');
  controlsEl.id = 'chess-controls';
  controlsEl.className = 'chess-controls';
  wrapper.appendChild(controlsEl);

  const newGameBtn = document.createElement('button');
  newGameBtn.id = 'chess-new-game-btn';
  newGameBtn.className = 'chess-btn';
  newGameBtn.textContent = 'New Game';
  newGameBtn.addEventListener('click', () => {
    const freshState = createInitialGameState();
    const currentUI = uiStateMap.get(container);
    if (currentUI) {
      currentUI.gameState = freshState;
      currentUI.selectedPosition = null;
      currentUI.legalMovesForSelected = [];
    }
    renderBoard(container, freshState, [], null, (pos) => handleSquareClick(container, pos));
    renderStatus(container, freshState);
  });
  controlsEl.appendChild(newGameBtn);

  renderBoard(container, state, [], null, (pos) => handleSquareClick(container, pos));
  renderStatus(container, state);
}

function handleSquareClick(container: HTMLElement, pos: Position): void {
  const uiState = uiStateMap.get(container);
  if (!uiState) return;

  const { gameState, selectedPosition } = uiState;

  if (gameState.isCheckmate || gameState.isStalemate) return;

  const { board, currentTurn } = gameState;
  const clickedPiece = board[pos.row] && board[pos.row][pos.col] !== undefined
    ? board[pos.row][pos.col]
    : null;

  if (selectedPosition === null) {
    if (clickedPiece && clickedPiece.color === currentTurn) {
      const allLegal = getAllLegalMoves(gameState, currentTurn);
      const movesForPiece = allLegal.filter(
        (m: Move) => m.from.row === pos.row && m.from.col === pos.col
      );
      uiState.selectedPosition = pos;
      uiState.legalMovesForSelected = movesForPiece;
      renderBoard(container, gameState, movesForPiece, pos, (p) => handleSquareClick(container, p));
    }
    return;
  }

  const { legalMovesForSelected } = uiState;

  if (clickedPiece && clickedPiece.color === currentTurn) {
    if (selectedPosition.row === pos.row && selectedPosition.col === pos.col) {
      uiState.selectedPosition = null;
      uiState.legalMovesForSelected = [];
      renderBoard(container, gameState, [], null, (p) => handleSquareClick(container, p));
      return;
    }
    const allLegal = getAllLegalMoves(gameState, currentTurn);
    const movesForPiece = allLegal.filter(
      (m: Move) => m.from.row === pos.row && m.from.col === pos.col
    );
    uiState.selectedPosition = pos;
    uiState.legalMovesForSelected = movesForPiece;
    renderBoard(container, gameState, movesForPiece, pos, (p) => handleSquareClick(container, p));
    return;
  }

  const matchingMove = legalMovesForSelected.find(
    (m: Move) => m.to.row === pos.row && m.to.col === pos.col
  );

  if (matchingMove) {
    try {
      const newState = applyMove(gameState, matchingMove);
      uiState.gameState = newState;
      uiState.selectedPosition = null;
      uiState.legalMovesForSelected = [];
      renderBoard(container, newState, [], null, (p) => handleSquareClick(container, p));
      renderStatus(container, newState);
    } catch (err) {
      console.error('Failed to apply move:', err);
      throw err;
    }
    return;
  }

  uiState.selectedPosition = null;
  uiState.legalMovesForSelected = [];
  renderBoard(container, gameState, [], null, (p) => handleSquareClick(container, p));
}

export function renderBoard(
  container: HTMLElement,
  state: GameState,
  legalMoves: Move[],
  selectedPosition: Position | null,
  onSquareClick: (pos: Position) => void
): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  if (!Array.isArray(legalMoves)) {
    throw new TypeError('legalMoves must be an array');
  }

  // Ensure the board container element exists
  let boardEl = container.querySelector('#chess-board') as HTMLElement | null;
  if (!boardEl) {
    // Create the board container structure if it doesn't exist (standalone renderBoard call)
    let wrapper = container.querySelector('#chess-ui-wrapper') as HTMLElement | null;
    if (!wrapper) {
      wrapper = document.createElement('div');
      wrapper.id = 'chess-ui-wrapper';
      wrapper.className = 'chess-container';
      container.appendChild(wrapper);
    }

    let statusEl = container.querySelector('#chess-status') as HTMLElement | null;
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.id = 'chess-status';
      statusEl.className = 'chess-status';
      wrapper.appendChild(statusEl);
    }

    let boardWrapper = container.querySelector('#chess-board-wrapper') as HTMLElement | null;
    if (!boardWrapper) {
      boardWrapper = document.createElement('div');
      boardWrapper.id = 'chess-board-wrapper';
      boardWrapper.className = 'chess-board-wrapper';
      wrapper.appendChild(boardWrapper);
    }

    boardEl = document.createElement('div');
    boardEl.id = 'chess-board';
    boardEl.className = 'chess-board';
    boardWrapper.appendChild(boardEl);
  }

  boardEl.innerHTML = '';

  const validToPositions = new Set<string>();
  const capturePositions = new Set<string>();

  legalMoves.forEach((move) => {
    const key = `${move.to.row},${move.to.col}`;
    validToPositions.add(key);
    if (move.capturedPiece || move.isEnPassant) {
      capturePositions.add(key);
    }
  });

  let kingInCheckPos: Position | null = null;
  if (state.isCheck) {
    try {
      const { findKing } = require('./checkDetection');
      if (typeof findKing === 'function') {
        kingInCheckPos = findKing(state.board, state.currentTurn);
      }
    } catch (_e) {
      // findKing not available via require, skip check highlight
    }
  }

  // Build the board as a <table> with <tr> rows and <td> cells
  const table = document.createElement('table');
  table.style.borderCollapse = 'collapse';

  for (let row = 0; row < 8; row++) {
    const tr = document.createElement('tr');

    for (let col = 0; col < 8; col++) {
      const td = document.createElement('td');
      const isLight = (row + col) % 2 === 0;
      td.className = isLight ? 'light' : 'dark';

      const posKey = `${row},${col}`;
      const isSelected =
        selectedPosition !== null &&
        selectedPosition.row === row &&
        selectedPosition.col === col;

      if (isSelected) {
        td.classList.add('selected');
      }

      const isValidMove = validToPositions.has(posKey);
      const isCapture = capturePositions.has(posKey);

      if (isValidMove && !isSelected) {
        if (isCapture) {
          td.classList.add('valid-capture');
        } else {
          td.classList.add('valid-move');
        }
      }

      if (
        kingInCheckPos !== null &&
        kingInCheckPos.row === row &&
        kingInCheckPos.col === col
      ) {
        td.classList.add('in-check');
      }

      const piece = state.board[row] && state.board[row][col] !== undefined
        ? state.board[row][col]
        : null;

      if (piece !== null && piece !== undefined) {
        const pieceEl = document.createElement('span');
        pieceEl.className = `piece ${piece.color === Color.White ? 'white' : 'black'}`;
        pieceEl.textContent = getPieceSymbol(piece);
        td.appendChild(pieceEl);
      }

      const capturedRow = row;
      const capturedCol = col;
      td.addEventListener('click', () => {
        if (typeof onSquareClick === 'function') {
          onSquareClick({ row: capturedRow, col: capturedCol });
        }
      });

      tr.appendChild(td);
    }

    table.appendChild(tr);
  }

  boardEl.appendChild(table);

  renderStatus(container, state);
}

export function renderStatus(container: HTMLElement, state: GameState): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }

  // Ensure status element exists
  let statusEl = container.querySelector('#chess-status') as HTMLElement | null;
  if (!statusEl) {
    statusEl = document.createElement('div');
    statusEl.id = 'chess-status';
    statusEl.className = 'chess-status';
    container.appendChild(statusEl);
  }

  statusEl.className = 'chess-status';

  let statusText = '';

  if (state.isCheckmate) {
    const winner = state.currentTurn === Color.White ? 'Black' : 'White';
    statusText = `Checkmate! ${winner} wins!`;
    statusEl.classList.add('checkmate');
  } else if (state.isStalemate) {
    statusText = 'Stalemate! The game is a draw.';
    statusEl.classList.add('stalemate');
  } else if (state.isCheck) {
    const turnText = state.currentTurn === Color.White ? 'White' : 'Black';
    statusText = `${turnText} is in Check!`;
    statusEl.classList.add('check');
  } else {
    const turnText = state.currentTurn === Color.White ? 'White' : 'Black';
    statusText = `${turnText}'s turn`;
  }

  statusEl.textContent = statusText;
}