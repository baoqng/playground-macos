// bloom-deps:
import { GameState, Position, Move, Piece, PieceType, Color, GameStatus, BoardState } from './types';
import { formatGameStatus } from './notation';

const PIECE_UNICODE: Record<Color, Record<PieceType, string>> = {
  [Color.White]: {
    [PieceType.King]: '♔',
    [PieceType.Queen]: '♕',
    [PieceType.Rook]: '♖',
    [PieceType.Bishop]: '♗',
    [PieceType.Knight]: '♘',
    [PieceType.Pawn]: '♙',
  },
  [Color.Black]: {
    [PieceType.King]: '♚',
    [PieceType.Queen]: '♛',
    [PieceType.Rook]: '♜',
    [PieceType.Bishop]: '♝',
    [PieceType.Knight]: '♞',
    [PieceType.Pawn]: '♟',
  },
};

export function getPieceUnicode(piece: Piece): string {
  if (
    typeof piece !== 'object' ||
    piece === null ||
    typeof piece.color !== 'string' ||
    typeof piece.type !== 'string'
  ) {
    throw new TypeError('getPieceUnicode: piece must be a valid Piece object');
  }
  const colorMap = PIECE_UNICODE[piece.color];
  if (!colorMap) {
    throw new Error(`getPieceUnicode: unknown color "${piece.color}"`);
  }
  const symbol = colorMap[piece.type];
  if (!symbol) {
    throw new Error(`getPieceUnicode: unknown piece type "${piece.type}"`);
  }
  return symbol;
}

function getStyles(): string {
  return `
    <style id="chess-ui-styles">
      .chess-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        font-family: 'Segoe UI', Arial, sans-serif;
        padding: 16px;
        background: #1a1a2e;
        min-height: 100vh;
        color: #e0e0e0;
        box-sizing: border-box;
      }
      .chess-title {
        font-size: 2rem;
        font-weight: bold;
        margin-bottom: 12px;
        color: #f0d9b5;
        letter-spacing: 2px;
      }
      .chess-layout {
        display: flex;
        flex-direction: row;
        gap: 24px;
        align-items: flex-start;
        flex-wrap: wrap;
        justify-content: center;
      }
      .board-wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .board-coords-row {
        display: flex;
        flex-direction: row;
        margin-left: 24px;
      }
      .board-coord-cell {
        width: 64px;
        text-align: center;
        font-size: 0.75rem;
        color: #b0a090;
        user-select: none;
      }
      .board-row-wrapper {
        display: flex;
        flex-direction: row;
        align-items: center;
      }
      .board-rank-label {
        width: 20px;
        font-size: 0.75rem;
        color: #b0a090;
        text-align: center;
        user-select: none;
      }
      .chess-board {
        display: grid;
        grid-template-columns: repeat(8, 64px);
        grid-template-rows: repeat(8, 64px);
        border: 3px solid #b0a090;
        box-shadow: 0 8px 32px rgba(0,0,0,0.6);
      }
      .chess-square {
        width: 64px;
        height: 64px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        position: relative;
        transition: background 0.1s;
        user-select: none;
      }
      .chess-square.light {
        background: #f0d9b5;
      }
      .chess-square.dark {
        background: #b58863;
      }
      .chess-square.selected {
        background: #7fc97f !important;
      }
      .chess-square.legal-move {
        background: #cdd16e !important;
      }
      .chess-square.legal-capture {
        background: #e06060 !important;
      }
      .chess-square.last-move-from {
        background: #aaa23a !important;
      }
      .chess-square.last-move-to {
        background: #cdd26a !important;
      }
      .chess-piece {
        font-size: 2.4rem;
        line-height: 1;
        cursor: pointer;
        z-index: 1;
        text-shadow: 0 1px 3px rgba(0,0,0,0.5);
      }
      .chess-piece.white-piece {
        color: #fff;
        text-shadow: 0 0 3px #333, 0 1px 2px #000;
      }
      .chess-piece.black-piece {
        color: #1a1a1a;
        text-shadow: 0 0 3px #ccc, 0 1px 2px #888;
      }
      .legal-dot {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: rgba(0,0,0,0.25);
        position: absolute;
        pointer-events: none;
      }
      .legal-capture-ring {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        border: 5px solid rgba(0,0,0,0.25);
        position: absolute;
        pointer-events: none;
        box-sizing: border-box;
      }
      .side-panel {
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-width: 200px;
        max-width: 260px;
      }
      .panel-box {
        background: #16213e;
        border-radius: 10px;
        padding: 14px 16px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.4);
      }
      .panel-box h3 {
        margin: 0 0 8px 0;
        font-size: 1rem;
        color: #f0d9b5;
        border-bottom: 1px solid #334;
        padding-bottom: 4px;
      }
      .status-active { color: #7fc97f; }
      .status-check { color: #f0a030; font-weight: bold; }
      .status-checkmate { color: #e06060; font-weight: bold; }
      .status-stalemate { color: #a0c0e0; }
      .status-draw { color: #a0c0e0; }
      .turn-indicator {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1rem;
      }
      .turn-dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid #888;
      }
      .turn-dot.white { background: #fff; }
      .turn-dot.black { background: #222; }
      .captured-pieces {
        font-size: 1.3rem;
        line-height: 1.6;
        letter-spacing: 1px;
        min-height: 28px;
      }
      .captured-label {
        font-size: 0.8rem;
        color: #a0a0a0;
        margin-bottom: 2px;
      }
      .move-history-list {
        max-height: 240px;
        overflow-y: auto;
        font-size: 0.85rem;
        font-family: monospace;
      }
      .move-history-item {
        display: flex;
        gap: 8px;
        padding: 2px 0;
        border-bottom: 1px solid #223;
      }
      .move-num {
        color: #888;
        min-width: 28px;
      }
      .move-white { color: #f0d9b5; min-width: 72px; }
      .move-black { color: #b58863; }
      .restart-btn {
        background: #c0392b;
        color: #fff;
        border: none;
        border-radius: 8px;
        padding: 10px 24px;
        font-size: 1rem;
        cursor: pointer;
        font-weight: bold;
        letter-spacing: 1px;
        transition: background 0.2s;
        width: 100%;
      }
      .restart-btn:hover { background: #e74c3c; }
      .promotion-overlay {
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0,0,0,0.65);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }
      .promotion-dialog {
        background: #16213e;
        border-radius: 14px;
        padding: 24px 32px;
        box-shadow: 0 8px 40px rgba(0,0,0,0.8);
        text-align: center;
      }
      .promotion-dialog h2 {
        margin: 0 0 16px 0;
        color: #f0d9b5;
        font-size: 1.3rem;
      }
      .promotion-choices {
        display: flex;
        gap: 12px;
        justify-content: center;
      }
      .promotion-choice-btn {
        background: #0f3460;
        border: 2px solid #b58863;
        border-radius: 10px;
        width: 72px;
        height: 72px;
        font-size: 2.6rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s, border-color 0.15s;
        color: inherit;
      }
      .promotion-choice-btn:hover {
        background: #1a4a80;
        border-color: #f0d9b5;
      }
      @media (max-width: 700px) {
        .chess-layout { flex-direction: column; align-items: center; }
        .chess-square { width: 44px; height: 44px; }
        .chess-piece { font-size: 1.7rem; }
        .chess-board { grid-template-columns: repeat(8, 44px); grid-template-rows: repeat(8, 44px); }
        .board-coord-cell { width: 44px; }
        .legal-dot { width: 14px; height: 14px; }
        .legal-capture-ring { width: 40px; height: 40px; }
        .side-panel { max-width: 100%; width: 100%; }
      }
    </style>
  `;
}

function ensureContainer(): HTMLElement {
  let container = document.getElementById('chess-app-root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'chess-app-root';
    document.body.appendChild(container);
  }
  return container;
}

function ensureStyles(): void {
  if (!document.getElementById('chess-ui-styles')) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = getStyles();
    const styleEl = tempDiv.querySelector('style');
    if (styleEl) {
      document.head.appendChild(styleEl);
    }
  }
}

export function initializeUI(): void {
  ensureStyles();
  const container = ensureContainer();
  container.innerHTML = '<div class="chess-container"><div class="chess-title">♔ Chess ♚</div><div id="chess-board-area"></div></div>';
}

function getStatusClass(status: GameStatus): string {
  switch (status) {
    case GameStatus.Active: return 'status-active';
    case GameStatus.Check: return 'status-check';
    case GameStatus.Checkmate: return 'status-checkmate';
    case GameStatus.Stalemate: return 'status-stalemate';
    case GameStatus.Draw: return 'status-draw';
    default: return 'status-active';
  }
}

function buildMoveHistoryHTML(moveHistory: Move[]): string {
  if (!Array.isArray(moveHistory) || moveHistory.length === 0) {
    return '<div style="color:#666;font-size:0.85rem;">No moves yet</div>';
  }
  const rows: string[] = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    const moveNum = Math.floor(i / 2) + 1;
    const whiteMove = moveHistory[i];
    const blackMove = i + 1 < moveHistory.length ? moveHistory[i + 1] : null;
    const whiteMoveText = whiteMove
      ? `${colToFile(whiteMove.from.col)}${rowToRank(whiteMove.from.row)}-${colToFile(whiteMove.to.col)}${rowToRank(whiteMove.to.row)}`
      : '';
    const blackMoveText = blackMove
      ? `${colToFile(blackMove.from.col)}${rowToRank(blackMove.from.row)}-${colToFile(blackMove.to.col)}${rowToRank(blackMove.to.row)}`
      : '';
    rows.push(`
      <div class="move-history-item">
        <span class="move-num">${moveNum}.</span>
        <span class="move-white">${whiteMoveText}</span>
        <span class="move-black">${blackMoveText}</span>
      </div>
    `);
  }
  return rows.join('');
}

function colToFile(col: number): string {
  if (typeof col !== 'number' || col < 0 || col > 7) return '?';
  return String.fromCharCode(97 + col);
}

function rowToRank(row: number): string {
  if (typeof row !== 'number' || row < 0 || row > 7) return '?';
  return String(8 - row);
}

function buildCapturedPiecesHTML(capturedPieces: Piece[], forColor: Color): string {
  if (!Array.isArray(capturedPieces)) return '';
  const pieces = capturedPieces.filter(
    (p) => p !== null && typeof p === 'object' && p.color === forColor
  );
  if (pieces.length === 0) return '<span style="color:#555;">—</span>';
  return pieces.map((p) => {
    try {
      return `<span>${getPieceUnicode(p)}</span>`;
    } catch {
      return '';
    }
  }).join('');
}

function isLegalMoveTarget(legalMoves: Move[], row: number, col: number): Move | null {
  if (!Array.isArray(legalMoves)) return null;
  for (const move of legalMoves) {
    if (
      move !== null &&
      typeof move === 'object' &&
      move.to !== null &&
      typeof move.to === 'object' &&
      move.to.row === row &&
      move.to.col === col
    ) {
      return move;
    }
  }
  return null;
}

export function renderBoard(
  state: GameState,
  selectedPosition: Position | null,
  legalMoves: Move[],
  onSquareClick: (position: Position) => void,
  onRestart: () => void,
  onPromotionChoice: (pieceType: PieceType) => void
): void {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('renderBoard: state must be a valid GameState object');
  }
  if (!Array.isArray(state.board)) {
    throw new TypeError('renderBoard: state.board must be an array');
  }
  if (typeof onSquareClick !== 'function') {
    throw new TypeError('renderBoard: onSquareClick must be a function');
  }
  if (typeof onRestart !== 'function') {
    throw new TypeError('renderBoard: onRestart must be a function');
  }
  if (typeof onPromotionChoice !== 'function') {
    throw new TypeError('renderBoard: onPromotionChoice must be a function');
  }

  ensureStyles();
  const container = ensureContainer();

  const lastMove =
    Array.isArray(state.moveHistory) && state.moveHistory.length > 0
      ? state.moveHistory[state.moveHistory.length - 1]
      : null;

  const legalMovesArr: Move[] = Array.isArray(legalMoves) ? legalMoves : [];

  let boardHTML = '<div class="chess-board" id="chess-board">';
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const isLight = (row + col) % 2 === 0;
      const squareClass = isLight ? 'light' : 'dark';

      const piece: Piece | null =
        Array.isArray(state.board[row]) ? (state.board[row][col] ?? null) : null;

      const isSelected =
        selectedPosition !== null &&
        typeof selectedPosition === 'object' &&
        selectedPosition.row === row &&
        selectedPosition.col === col;

      const legalMove = isLegalMoveTarget(legalMovesArr, row, col);
      const isLegal = legalMove !== null;
      const isCapture = isLegal && (legalMove!.captured != null || legalMove!.isEnPassant === true);

      const isLastMoveFrom =
        lastMove !== null &&
        typeof lastMove === 'object' &&
        lastMove.from !== null &&
        typeof lastMove.from === 'object' &&
        lastMove.from.row === row &&
        lastMove.from.col === col;
      const isLastMoveTo =
        lastMove !== null &&
        typeof lastMove === 'object' &&
        lastMove.to !== null &&
        typeof lastMove.to === 'object' &&
        lastMove.to.row === row &&
        lastMove.to.col === col;

      let classes = `chess-square ${squareClass}`;
      if (isSelected) {
        classes += ' selected';
      } else if (isCapture) {
        classes += ' legal-capture';
      } else if (isLegal) {
        classes += ' legal-move';
      } else if (isLastMoveFrom) {
        classes += ' last-move-from';
      } else if (isLastMoveTo) {
        classes += ' last-move-to';
      }

      const dataRow = row;
      const dataCol = col;

      let innerHTML = '';
      if (piece !== null && typeof piece === 'object') {
        try {
          const symbol = getPieceUnicode(piece);
          const pieceColorClass = piece.color === Color.White ? 'white-piece' : 'black-piece';
          innerHTML += `<span class="chess-piece ${pieceColorClass}" aria-label="${piece.color} ${piece.type}">${symbol}</span>`;
        } catch {
          // skip rendering if piece is malformed
        }
      }
      if (isLegal && !isCapture) {
        innerHTML += `<div class="legal-dot"></div>`;
      } else if (isCapture) {
        innerHTML += `<div class="legal-capture-ring"></div>`;
      }

      boardHTML += `<div class="${classes}" data-row="${dataRow}" data-col="${dataCol}" role="button" tabindex="0" aria-label="Square ${colToFile(col)}${rowToRank(row)}">${innerHTML}</div>`;
    }
  }
  boardHTML += '</div>';

  const fileLabels = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const fileLabelHTML = `
    <div class="board-coords-row">
      ${fileLabels.map((f) => `<div class="board-coord-cell">${f}</div>`).join('')}
    </div>
  `;

  const rankRows: string[] = [];
  for (let row = 0; row < 8; row++) {
    rankRows.push(`<div class="board-rank-label">${8 - row}</div>`);
  }

  const statusText =
    typeof formatGameStatus === 'function'
      ? formatGameStatus(state.status, state.turn)
      : `${state.status}`;
  const statusClass = getStatusClass(state.status);

  const capturedByBlack = buildCapturedPiecesHTML(state.capturedPieces, Color.White);
  const capturedByWhite = buildCapturedPiecesHTML(state.capturedPieces, Color.Black);

  const moveHistoryHTML = buildMoveHistoryHTML(state.moveHistory);

  const turnDotClass = state.turn === Color.White ? 'white' : 'black';
  const turnLabel = state.turn === Color.White ? 'White' : 'Black';

  const isGameOver =
    state.status === GameStatus.Checkmate ||
    state.status === GameStatus.Stalemate ||
    state.status === GameStatus.Draw;

  const html = `
    <div class="chess-container" id="chess-main-container">
      <div class="chess-title">♔ Chess ♚</div>
      <div class="chess-layout">
        <div class="board-wrapper">
          <div class="board-row-wrapper">
            <div style="width:20px;"></div>
            ${fileLabelHTML}
          </div>
          <div style="display:flex;flex-direction:row;align-items:flex-start;">
            <div style="display:flex;flex-direction:column;justify-content:space-around;height:512px;padding-top:0;">
              ${rankRows.map((r) => r).join('')}
            </div>
            ${boardHTML}
          </div>
          ${fileLabelHTML}
        </div>
        <div class="side-panel">
          <div class="panel-box">
            <h3>Status</h3>
            <div class="${statusClass}" style="font-size:1.05rem;">${statusText}</div>
          </div>
          <div class="panel-box">
            <h3>Turn</h3>
            <div class="turn-indicator">
              <div class="turn-dot ${turnDotClass}"></div>
              <span>${isGameOver ? 'Game Over' : turnLabel + "'s turn"}</span>
            </div>
          </div>
          <div class="panel-box">
            <h3>Captured Pieces</h3>
            <div class="captured-label">By White:</div>
            <div class="captured-pieces">${capturedByWhite}</div>
            <div class="captured-label" style="margin-top:6px;">By Black:</div>
            <div class="captured-pieces">${capturedByBlack}</div>
          </div>
          <div class="panel-box">
            <h3>Move History</h3>
            <div class="move-history-list" id="move-history-list">
              ${moveHistoryHTML}
            </div>
          </div>
          <button class="restart-btn" id="chess-restart-btn">↺ New Game</button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  const boardEl = document.getElementById('chess-board');
  if (boardEl) {
    boardEl.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;
      const square = target.closest('[data-row]') as HTMLElement | null;
      if (!square) return;
      const rowAttr = square.getAttribute('data-row');
      const colAttr = square.getAttribute('data-col');
      if (rowAttr === null || rowAttr === undefined || colAttr === null || colAttr === undefined) return;
      const row = parseInt(rowAttr, 10);
      const col = parseInt(colAttr, 10);
      if (isNaN(row) || isNaN(col)) return;
      if (row < 0 || row > 7 || col < 0 || col > 7) return;
      try {
        onSquareClick({ row, col });
      } catch (err) {
        console.error('onSquareClick error:', err);
        throw err;
      }
    });

    boardEl.addEventListener('keydown', (e: Event) => {
      const keyEvent = e as KeyboardEvent;
      if (keyEvent.key !== 'Enter' && keyEvent.key !== ' ') return;
      const target = keyEvent.target as HTMLElement;
      const square = target.closest('[data-row]') as HTMLElement | null;
      if (!square) return;
      const rowAttr = square.getAttribute('data-row');
      const colAttr = square.getAttribute('data-col');
      if (rowAttr === null || rowAttr === undefined || colAttr === null || colAttr === undefined) return;
      const row = parseInt(rowAttr, 10);
      const col = parseInt(colAttr, 10);
      if (isNaN(row) || isNaN(col)) return;
      try {
        onSquareClick({ row, col });
      } catch (err) {
        console.error('onSquareClick (keyboard) error:', err);
        throw err;
      }
    });
  }

  const restartBtn = document.getElementById('chess-restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      try {
        onRestart();
      } catch (err) {
        console.error('onRestart error:', err);
        throw err;
      }
    });
  }

  const historyList = document.getElementById('move-history-list');
  if (historyList) {
    historyList.scrollTop = historyList.scrollHeight;
  }
}

export function showPromotionDialog(color: Color, onChoice: (pieceType: PieceType) => void): void {
  if (typeof color !== 'string') {
    throw new TypeError('showPromotionDialog: color must be a Color enum value');
  }
  if (typeof onChoice !== 'function') {
    throw new TypeError('showPromotionDialog: onChoice must be a function');
  }

  hidePromotionDialog();

  const promotionPieces: PieceType[] = [
    PieceType.Queen,
    PieceType.Rook,
    PieceType.Bishop,
    PieceType.Knight,
  ];

  const choicesHTML = promotionPieces.map((pt) => {
    const piece: Piece = { type: pt, color };
    let symbol = '';
    try {
      symbol = getPieceUnicode(piece);
    } catch {
      symbol = pt[0] ?? '?';
    }
    return `<button class="promotion-choice-btn" data-piece="${pt}" title="${pt}" aria-label="Promote to ${pt}">${symbol}</button>`;
  }).join('');

  const overlayHTML = `
    <div class="promotion-overlay" id="promotion-overlay" role="dialog" aria-modal="true" aria-label="Pawn Promotion">
      <div class="promotion-dialog">
        <h2>Choose Promotion Piece</h2>
        <div class="promotion-choices">${choicesHTML}</div>
      </div>
    </div>
  `;

  const overlayContainer = document.createElement('div');
  overlayContainer.id = 'promotion-overlay-container';
  overlayContainer.innerHTML = overlayHTML;
  document.body.appendChild(overlayContainer);

  const overlay = document.getElementById('promotion-overlay');
  if (overlay) {
    overlay.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('[data-piece]') as HTMLElement | null;
      if (!btn) return;
      const pieceType = btn.getAttribute('data-piece') as PieceType | null;
      if (!pieceType) return;
      const validTypes: string[] = Object.values(PieceType);
      if (!validTypes.includes(pieceType)) {
        console.error(`showPromotionDialog: invalid piece type "${pieceType}"`);
        return;
      }
      hidePromotionDialog();
      try {
        onChoice(pieceType);
      } catch (err) {
        console.error('onChoice (promotion) error:', err);
        throw err;
      }
    });
  }
}

export function hidePromotionDialog(): void {
  const existing = document.getElementById('promotion-overlay-container');
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }
  const existingOverlay = document.getElementById('promotion-overlay');
  if (existingOverlay && existingOverlay.parentNode) {
    existingOverlay.parentNode.removeChild(existingOverlay);
  }
}