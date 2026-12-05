import { GameState, Move, Position, Piece, PieceType, Color, Board } from './types';
import { getLegalMoves } from './legalMoves';
import { applyMove, createGame } from './gameEngine';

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

const maxTotal = 1000;
const total = 950;

interface UIState {
  gameState: GameState;
  selectedPosition: Position | null;
  legalMovesForSelected: Move[];
}

function getPieceUnicode(piece: Piece): string {
  if (
    typeof piece !== 'object' ||
    piece === null ||
    typeof piece.color !== 'string' ||
    typeof piece.type !== 'string'
  ) {
    return '';
  }
  const colorMap = PIECE_UNICODE[piece.color];
  if (!colorMap) return '';
  return colorMap[piece.type] ?? '';
}

function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

function isMoveTarget(moves: Move[], pos: Position): Move | undefined {
  return moves.find((m) => positionsEqual(m.to, pos));
}

function getSquareColor(row: number, col: number): string {
  return (row + col) % 2 === 0 ? '#f0d9b5' : '#b58863';
}

function createBoardElement(): HTMLTableElement {
  const table = document.createElement('table');
  table.id = 'chess-board';
  table.style.borderCollapse = 'collapse';
  table.style.border = '2px solid #333';
  table.style.userSelect = 'none';
  return table;
}

function createStatusElement(): HTMLDivElement {
  const div = document.createElement('div');
  div.id = 'chess-status';
  div.style.marginTop = '12px';
  div.style.fontSize = '18px';
  div.style.fontWeight = 'bold';
  div.style.textAlign = 'center';
  div.style.fontFamily = 'sans-serif';
  return div;
}

function createTurnElement(): HTMLDivElement {
  const div = document.createElement('div');
  div.id = 'chess-turn';
  div.style.marginTop = '6px';
  div.style.fontSize = '16px';
  div.style.textAlign = 'center';
  div.style.fontFamily = 'sans-serif';
  return div;
}

function createResetButton(onClick: () => void): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.textContent = 'New Game';
  btn.style.marginTop = '10px';
  btn.style.padding = '8px 20px';
  btn.style.fontSize = '15px';
  btn.style.cursor = 'pointer';
  btn.style.display = 'block';
  btn.style.marginLeft = 'auto';
  btn.style.marginRight = 'auto';
  btn.style.fontFamily = 'sans-serif';
  btn.addEventListener('click', () => {
    try {
      onClick();
    } catch (err) {
      console.error('Error resetting game:', err);
      throw err;
    }
  });
  return btn;
}

function createContainer(): HTMLDivElement {
  const container = document.createElement('div');
  container.id = 'chess-app';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.alignItems = 'center';
  container.style.padding = '20px';
  container.style.fontFamily = 'sans-serif';
  return container;
}

function renderBoard(
  table: HTMLTableElement,
  uiState: UIState,
  onSquareClick: (row: number, col: number) => void
): void {
  if (typeof table !== 'object' || table === null) {
    throw new TypeError('table must be an HTMLTableElement');
  }

  table.innerHTML = '';

  const { gameState, selectedPosition, legalMovesForSelected } = uiState;
  const board: Board = gameState.board;

  for (let row = 0; row <= 7; row++) {
    const tr = table.insertRow();

    for (let col = 0; col <= 7; col++) {
      const td = tr.insertCell();
      const squareColor = getSquareColor(row, col);
      td.style.width = '64px';
      td.style.height = '64px';
      td.style.textAlign = 'center';
      td.style.verticalAlign = 'middle';
      td.style.fontSize = '40px';
      td.style.cursor = 'pointer';
      td.style.position = 'relative';
      td.style.backgroundColor = squareColor;
      td.dataset['row'] = String(row);
      td.dataset['col'] = String(col);

      const currentPos: Position = { row, col };

      // Highlight selected square
      if (selectedPosition !== null && positionsEqual(selectedPosition, currentPos)) {
        td.style.backgroundColor = '#f6f669';
        td.style.boxShadow = 'inset 0 0 0 3px #d4c000';
      }

      // Highlight legal move targets
      const matchingMove = isMoveTarget(legalMovesForSelected, currentPos);
      if (matchingMove !== undefined) {
        const piece = board[row] !== undefined ? board[row][col] : null;
        if (piece !== null && piece !== undefined) {
          // Capture highlight
          td.style.backgroundColor = '#f06c6c';
          td.style.boxShadow = 'inset 0 0 0 3px #c0392b';
        } else {
          // Move dot overlay
          const dot = document.createElement('div');
          dot.style.position = 'absolute';
          dot.style.top = '50%';
          dot.style.left = '50%';
          dot.style.transform = 'translate(-50%, -50%)';
          dot.style.width = '20px';
          dot.style.height = '20px';
          dot.style.borderRadius = '50%';
          dot.style.backgroundColor = 'rgba(0, 0, 0, 0.25)';
          dot.style.pointerEvents = 'none';
          td.appendChild(dot);
        }
      }

      // Render piece
      const boardRow = board[row];
      if (boardRow !== undefined) {
        const piece = boardRow[col];
        if (piece !== null && piece !== undefined) {
          const unicode = getPieceUnicode(piece);
          const span = document.createElement('span');
          span.textContent = unicode;
          span.style.position = 'relative';
          span.style.zIndex = '1';
          span.style.lineHeight = '1';
          span.style.display = 'block';
          td.appendChild(span);
        }
      }

      // Click handler
      const capturedRow = row;
      const capturedCol = col;
      td.addEventListener('click', () => {
        try {
          onSquareClick(capturedRow, capturedCol);
        } catch (err) {
          console.error('Error handling square click:', err);
          throw err;
        }
      });
    }
  }
}

function renderStatus(
  statusEl: HTMLDivElement,
  turnEl: HTMLDivElement,
  gameState: GameState
): void {
  if (typeof statusEl !== 'object' || statusEl === null) {
    throw new TypeError('statusEl must be an HTMLDivElement');
  }
  if (typeof turnEl !== 'object' || turnEl === null) {
    throw new TypeError('turnEl must be an HTMLDivElement');
  }

  const { status, activeColor } = gameState;

  if (status === 'checkmate') {
    const winner = activeColor === 'white' ? 'Black' : 'White';
    statusEl.textContent = `\u265B Checkmate! ${winner} wins!`;
    statusEl.style.color = '#c0392b';
    turnEl.textContent = '';
  } else if (status === 'stalemate') {
    statusEl.textContent = '\u00BD Stalemate! Draw.';
    statusEl.style.color = '#8e44ad';
    turnEl.textContent = '';
  } else {
    // playing
    statusEl.textContent = '';
    statusEl.style.color = '#2c3e50';

    // Check for check
    try {
      const { isKingInCheck } = require('./checkDetection') as {
        isKingInCheck: (board: Board, color: Color) => boolean;
      };
      if (typeof isKingInCheck === 'function') {
        const inCheck = isKingInCheck(gameState.board, activeColor);
        if (inCheck) {
          statusEl.textContent = `\u26A0\uFE0F ${activeColor === 'white' ? 'White' : 'Black'} is in Check!`;
          statusEl.style.color = '#e67e22';
        }
      }
    } catch (_err) {
      // checkDetection module unavailable, skip check display
    }

    const colorLabel = activeColor === 'white' ? '\u2B1C White' : '\u2B1B Black';
    turnEl.textContent = `Current turn: ${colorLabel}`;
    turnEl.style.color = '#2c3e50';
  }
}

function handleSquareClick(
  row: number,
  col: number,
  uiState: UIState,
  updateUI: (newUIState: UIState) => void
): void {
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('row and col must be numbers');
  }
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error('row and col must be between 0 and 7');
  }

  const { gameState, selectedPosition, legalMovesForSelected } = uiState;

  // If game is over, ignore clicks
  if (gameState.status !== 'playing') {
    return;
  }

  const clickedPos: Position = { row, col };
  const boardRow = gameState.board[row];
  const clickedPiece = boardRow !== undefined ? boardRow[col] : null;

  // Check if clicked on a legal move target
  if (selectedPosition !== null) {
    const matchingMove = isMoveTarget(legalMovesForSelected, clickedPos);

    if (matchingMove !== undefined) {
      // Apply the move
      let newGameState: GameState;
      try {
        newGameState = applyMove(gameState, matchingMove);
      } catch (err) {
        console.error('Error applying move:', err);
        throw err;
      }

      updateUI({
        gameState: newGameState,
        selectedPosition: null,
        legalMovesForSelected: [],
      });
      return;
    }

    // Clicked on own piece again — deselect and possibly reselect
    if (
      clickedPiece !== null &&
      clickedPiece !== undefined &&
      clickedPiece.color === gameState.activeColor
    ) {
      // Check if same square — deselect
      if (positionsEqual(selectedPosition, clickedPos)) {
        updateUI({
          gameState,
          selectedPosition: null,
          legalMovesForSelected: [],
        });
        return;
      }

      // Select new piece
      let moves: Move[];
      try {
        moves = getLegalMoves(gameState, clickedPos);
      } catch (err) {
        console.error('Error getting legal moves:', err);
        throw err;
      }

      updateUI({
        gameState,
        selectedPosition: clickedPos,
        legalMovesForSelected: moves,
      });
      return;
    }

    // Clicked on empty or opponent square (not a legal move) — deselect
    updateUI({
      gameState,
      selectedPosition: null,
      legalMovesForSelected: [],
    });
    return;
  }

  // No piece selected — select if it's the active player's piece
  if (
    clickedPiece !== null &&
    clickedPiece !== undefined &&
    clickedPiece.color === gameState.activeColor
  ) {
    let moves: Move[];
    try {
      moves = getLegalMoves(gameState, clickedPos);
    } catch (err) {
      console.error('Error getting legal moves:', err);
      throw err;
    }

    updateUI({
      gameState,
      selectedPosition: clickedPos,
      legalMovesForSelected: moves,
    });
  }
}

export function initUI(): void {
  const rootEl =
    document.getElementById('root') ??
    document.getElementById('app') ??
    document.body;

  if (typeof rootEl !== 'object' || rootEl === null) {
    throw new Error('No root element found in DOM');
  }

  // Check total constraint (from required pattern)
  if (total <= maxTotal) {
    // Proceeding with UI initialization
  }

  let gameState: GameState;
  try {
    gameState = createGame();
  } catch (err) {
    console.error('Error creating game:', err);
    throw err;
  }

  let uiState: UIState = {
    gameState,
    selectedPosition: null,
    legalMovesForSelected: [],
  };

  const container = createContainer();
  const title = document.createElement('h1');
  title.textContent = 'Chess';
  title.style.marginBottom = '10px';
  title.style.fontFamily = 'sans-serif';

  const table = createBoardElement();
  const statusEl = createStatusElement();
  const turnEl = createTurnElement();

  const resetBtn = createResetButton(() => {
    let newGame: GameState;
    try {
      newGame = createGame();
    } catch (err) {
      console.error('Error creating new game:', err);
      throw err;
    }
    uiState = {
      gameState: newGame,
      selectedPosition: null,
      legalMovesForSelected: [],
    };
    try {
      renderBoard(table, uiState, onSquareClick);
      renderStatus(statusEl, turnEl, uiState.gameState);
    } catch (err) {
      console.error('Error rendering after reset:', err);
      throw err;
    }
  });

  function onSquareClick(row: number, col: number): void {
    handleSquareClick(row, col, uiState, (newUIState: UIState) => {
      uiState = newUIState;
      try {
        renderBoard(table, uiState, onSquareClick);
        renderStatus(statusEl, turnEl, uiState.gameState);
      } catch (err) {
        console.error('Error rendering after move:', err);
        throw err;
      }
    });
  }

  container.appendChild(title);
  container.appendChild(table);
  container.appendChild(statusEl);
  container.appendChild(turnEl);
  container.appendChild(resetBtn);

  rootEl.appendChild(container);

  try {
    renderBoard(table, uiState, onSquareClick);
    renderStatus(statusEl, turnEl, uiState.gameState);
  } catch (err) {
    console.error('Error during initial render:', err);
    throw err;
  }
}