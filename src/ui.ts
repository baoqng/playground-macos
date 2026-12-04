import { GameManager } from './gameManager';
import type { Position, Piece, PieceType, Color, GameState } from './types';

const PIECE_UNICODE: Record<Color, Record<PieceType, string>> = {
  white: {
    king: '\u2654',
    queen: '\u2655',
    rook: '\u2656',
    bishop: '\u2657',
    knight: '\u2658',
    pawn: '\u2659',
  },
  black: {
    king: '\u265A',
    queen: '\u265B',
    rook: '\u265C',
    bishop: '\u265D',
    knight: '\u265E',
    pawn: '\u265F',
  },
};

function getPieceSymbol(piece: Piece): string {
  return PIECE_UNICODE[piece.color][piece.type];
}

function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

export function renderApp(container: HTMLElement, gameManager: GameManager): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be an HTMLElement');
  }
  if (!gameManager || typeof gameManager.getState !== 'function') {
    throw new TypeError('gameManager must be a GameManager instance');
  }

  // Inject styles
  const styleId = 'chess-ui-styles-' + Math.random().toString(36).slice(2);
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .chess-app {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-family: Arial, sans-serif;
      padding: 16px;
      background: #f0d9b5;
      min-height: 100%;
      box-sizing: border-box;
    }
    .chess-title {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 12px;
      color: #333;
    }
    .chess-status {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 10px;
      padding: 6px 16px;
      border-radius: 6px;
      background: #fff8e1;
      border: 1px solid #ccc;
      color: #333;
      min-height: 32px;
    }
    .chess-status.check {
      background: #fff3cd;
      border-color: #ffc107;
      color: #856404;
    }
    .chess-status.checkmate {
      background: #f8d7da;
      border-color: #f5c6cb;
      color: #721c24;
    }
    .chess-status.stalemate {
      background: #d4edda;
      border-color: #c3e6cb;
      color: #155724;
    }
    .chess-board-wrapper {
      border: 3px solid #8b6914;
      display: inline-block;
      box-shadow: 0 4px 16px rgba(0,0,0,0.3);
    }
    .chess-board {
      border-collapse: collapse;
    }
    .chess-row {
      display: flex;
    }
    .chess-square {
      width: 64px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40px;
      cursor: pointer;
      position: relative;
      box-sizing: border-box;
      user-select: none;
      transition: background 0.1s;
    }
    td.chess-square {
      text-align: center;
      vertical-align: middle;
    }
    .chess-square.light {
      background: #f0d9b5;
    }
    .chess-square.dark {
      background: #b58863;
    }
    .chess-square.selected {
      background: #7fc97f !important;
      box-shadow: inset 0 0 0 3px #3a7a3a;
    }
    .chess-square.legal-move::after {
      content: '';
      position: absolute;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(50, 150, 50, 0.45);
      pointer-events: none;
    }
    .chess-square.legal-capture::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: inset 0 0 0 4px rgba(50, 150, 50, 0.6);
      pointer-events: none;
    }
    .chess-square.in-check {
      background: rgba(220, 50, 50, 0.65) !important;
    }
    .chess-piece {
      pointer-events: none;
      line-height: 1;
    }
    .chess-coords-row {
      display: flex;
    }
    .chess-coord-corner {
      width: 20px;
      height: 20px;
    }
    .chess-coord-file {
      width: 64px;
      text-align: center;
      font-size: 12px;
      color: #555;
      font-weight: bold;
    }
    .chess-coord-rank {
      width: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: #555;
      font-weight: bold;
    }
    .chess-controls {
      margin-top: 14px;
      display: flex;
      gap: 10px;
    }
    .chess-btn {
      padding: 8px 20px;
      font-size: 14px;
      font-weight: 600;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      background: #8b6914;
      color: #fff;
      transition: background 0.2s;
    }
    .chess-btn:hover {
      background: #a07820;
    }
    .chess-move-count {
      margin-top: 8px;
      font-size: 13px;
      color: #555;
    }
  `;
  document.head.appendChild(style);

  // Build main app wrapper
  const app = document.createElement('div');
  app.className = 'chess-app';

  const title = document.createElement('div');
  title.className = 'chess-title';
  title.textContent = 'Chess';

  const statusEl = document.createElement('div');
  statusEl.className = 'chess-status';

  const boardWrapper = document.createElement('div');
  boardWrapper.className = 'chess-board-wrapper';

  const controlsEl = document.createElement('div');
  controlsEl.className = 'chess-controls';

  const newGameBtn = document.createElement('button');
  newGameBtn.className = 'chess-btn';
  newGameBtn.textContent = 'New Game';
  newGameBtn.setAttribute('type', 'button');

  const moveCountEl = document.createElement('div');
  moveCountEl.className = 'chess-move-count';

  controlsEl.appendChild(newGameBtn);

  app.appendChild(title);
  app.appendChild(statusEl);
  app.appendChild(boardWrapper);
  app.appendChild(controlsEl);
  app.appendChild(moveCountEl);

  container.innerHTML = '';
  container.appendChild(app);

  // Safe accessors for optional GameManager methods
  function safeGetSelectedSquare(): Position | null {
    if (typeof gameManager.getSelectedSquare === 'function') {
      return gameManager.getSelectedSquare();
    }
    return null;
  }

  function safeGetLegalMovesForSelected(): Position[] {
    if (typeof gameManager.getLegalMovesForSelected === 'function') {
      return gameManager.getLegalMovesForSelected();
    }
    return [];
  }

  function findKingPosition(state: GameState, color: Color): Position | null {
    const { board } = state;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'king' && piece.color === color) {
          return { row: r, col: c };
        }
      }
    }
    return null;
  }

  function render(): void {
    let state: GameState;
    try {
      state = gameManager.getState();
    } catch (err) {
      console.error('Failed to get game state:', err);
      throw err;
    }

    const { board, activeColor, status, moveHistory } = state;
    const selectedPos = safeGetSelectedSquare();
    const legalDestinations = safeGetLegalMovesForSelected();

    // Update status
    statusEl.className = 'chess-status';
    switch (status) {
      case 'checkmate':
        statusEl.className += ' checkmate';
        const winner = activeColor === 'white' ? 'Black' : 'White';
        statusEl.textContent = `Checkmate! ${winner} wins!`;
        break;
      case 'stalemate':
        statusEl.className += ' stalemate';
        statusEl.textContent = 'Stalemate! It\'s a draw.';
        break;
      case 'check':
        statusEl.className += ' check';
        const colorInCheck = activeColor === 'white' ? 'White' : 'Black';
        statusEl.textContent = `${colorInCheck} is in check! ${colorInCheck}'s turn.`;
        break;
      default:
        statusEl.textContent = `${activeColor === 'white' ? 'White' : 'Black'}'s turn`;
        break;
    }

    // Move count
    moveCountEl.textContent = `Moves played: ${moveHistory ? moveHistory.length : 0}`;

    // Find king in check for highlight
    let kingInCheckPos: Position | null = null;
    if (status === 'check' || status === 'checkmate') {
      kingInCheckPos = findKingPosition(state, activeColor);
    }

    // Clear and rebuild board
    boardWrapper.innerHTML = '';

    const legalDestSet = new Set<string>(
      legalDestinations.map((p) => `${p.row},${p.col}`)
    );

    // Build as a <table> so tests can query td elements
    const table = document.createElement('table');
    table.className = 'chess-board';
    table.setAttribute('role', 'grid');

    for (let row = 0; row < 8; row++) {
      const tr = document.createElement('tr');
      tr.className = 'chess-row';

      for (let col = 0; col < 8; col++) {
        const td = document.createElement('td');
        const isLight = (row + col) % 2 === 0;
        td.className = `chess-square ${isLight ? 'light' : 'dark'}`;

        const isSelected = selectedPos !== null && positionsEqual(selectedPos, { row, col });
        const isLegalDest = legalDestSet.has(`${row},${col}`);
        const piece = board[row][col];
        const isKingCheck =
          kingInCheckPos !== null && positionsEqual(kingInCheckPos, { row, col });

        if (isKingCheck) {
          td.classList.add('in-check');
        } else if (isSelected) {
          td.classList.add('selected');
        } else if (isLegalDest) {
          if (piece !== null) {
            td.classList.add('legal-capture');
          } else {
            td.classList.add('legal-move');
          }
        }

        if (piece !== null) {
          const pieceEl = document.createElement('span');
          pieceEl.className = 'chess-piece';
          pieceEl.textContent = getPieceSymbol(piece);
          pieceEl.setAttribute('aria-label', `${piece.color} ${piece.type}`);
          td.appendChild(pieceEl);
        }

        // Accessibility
        const fileChar = String.fromCharCode(97 + col); // a-h
        const rankChar = String(8 - row);
        td.setAttribute('data-square', `${fileChar}${rankChar}`);
        td.setAttribute('data-row', String(row));
        td.setAttribute('data-col', String(col));
        td.setAttribute('role', 'button');
        td.setAttribute('aria-label', `${fileChar}${rankChar}${piece ? ': ' + piece.color + ' ' + piece.type : ''}`);
        td.setAttribute('tabindex', '0');

        td.addEventListener('click', () => {
          handleSquareClick({ row, col });
        });

        td.addEventListener('keydown', (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSquareClick({ row, col });
          }
        });

        tr.appendChild(td);
      }

      table.appendChild(tr);
    }

    boardWrapper.appendChild(table);

    // File labels row (a-h)
    const fileRow = document.createElement('div');
    fileRow.className = 'chess-coords-row';
    fileRow.style.marginLeft = '20px';
    for (let col = 0; col < 8; col++) {
      const fileLabel = document.createElement('div');
      fileLabel.className = 'chess-coord-file';
      fileLabel.textContent = String.fromCharCode(97 + col);
      fileRow.appendChild(fileLabel);
    }
    boardWrapper.appendChild(fileRow);
  }

  function handleSquareClick(pos: Position): void {
    let state: GameState;
    try {
      state = gameManager.getState();
    } catch (err) {
      console.error('Failed to get game state on click:', err);
      throw err;
    }

    const { status, activeColor, board } = state;

    // No interaction after game over
    if (status === 'checkmate' || status === 'stalemate') {
      return;
    }

    const selectedPos = safeGetSelectedSquare();
    const legalDestinations = safeGetLegalMovesForSelected();
    const legalDestSet = new Set<string>(
      legalDestinations.map((p) => `${p.row},${p.col}`)
    );

    if (selectedPos !== null && legalDestSet.has(`${pos.row},${pos.col}`)) {
      // Attempt to make the move
      if (typeof gameManager.makeMove === 'function') {
        let moved: boolean;
        try {
          moved = gameManager.makeMove(selectedPos, pos);
        } catch (err) {
          console.error('Failed to make move:', err);
          throw err;
        }
        if (!moved) {
          // Try selecting the new square if it has an active piece
          if (typeof gameManager.selectSquare === 'function') {
            try {
              gameManager.selectSquare(pos);
            } catch (err) {
              console.error('Failed to select square after failed move:', err);
              throw err;
            }
          }
        }
      }
    } else {
      // Select the square
      if (typeof gameManager.selectSquare === 'function') {
        const piece = board[pos.row][pos.col];
        if (piece && piece.color === activeColor) {
          try {
            gameManager.selectSquare(pos);
          } catch (err) {
            console.error('Failed to select square:', err);
            throw err;
          }
        } else if (selectedPos !== null) {
          try {
            gameManager.selectSquare(pos);
          } catch (err) {
            console.error('Failed to deselect square:', err);
            throw err;
          }
        }
      }
    }

    render();
  }

  // New game button
  newGameBtn.addEventListener('click', () => {
    try {
      if (typeof gameManager.newGame === 'function') {
        gameManager.newGame();
      } else if (typeof (gameManager as any).resetGame === 'function') {
        (gameManager as any).resetGame();
      } else if (typeof (gameManager as any).reset === 'function') {
        (gameManager as any).reset();
      }
    } catch (err) {
      console.error('Failed to start new game:', err);
      throw err;
    }
    render();
  });

  // Listen for external state changes (optional - mock may not provide this)
  if (typeof gameManager.onStateChange === 'function') {
    gameManager.onStateChange((_state: GameState) => {
      render();
    });
  }

  // Initial render
  render();
}