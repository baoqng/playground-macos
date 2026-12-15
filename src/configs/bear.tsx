import { useState, useCallback } from 'react';

type PieceType = 'general' | 'advisor' | 'elephant' | 'horse' | 'chariot' | 'cannon' | 'soldier';
type Side = 'red' | 'black';

interface Piece {
  type: PieceType;
  side: Side;
}

type Board = (Piece | null)[][];

interface Position {
  row: number;
  col: number;
}

interface GameState {
  board: Board;
  currentTurn: Side;
  selectedPosition: Position | null;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  message: string;
}

const ROWS = 10;
const COLS = 9;

function createInitialBoard(): Board {
  const board: Board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

  // Red pieces (bottom, rows 5-9)
  board[9][0] = { type: 'chariot', side: 'red' };
  board[9][1] = { type: 'horse', side: 'red' };
  board[9][2] = { type: 'elephant', side: 'red' };
  board[9][3] = { type: 'advisor', side: 'red' };
  board[9][4] = { type: 'general', side: 'red' };
  board[9][5] = { type: 'advisor', side: 'red' };
  board[9][6] = { type: 'elephant', side: 'red' };
  board[9][7] = { type: 'horse', side: 'red' };
  board[9][8] = { type: 'chariot', side: 'red' };
  board[7][1] = { type: 'cannon', side: 'red' };
  board[7][7] = { type: 'cannon', side: 'red' };
  board[6][0] = { type: 'soldier', side: 'red' };
  board[6][2] = { type: 'soldier', side: 'red' };
  board[6][4] = { type: 'soldier', side: 'red' };
  board[6][6] = { type: 'soldier', side: 'red' };
  board[6][8] = { type: 'soldier', side: 'red' };

  // Black pieces (top, rows 0-4)
  board[0][0] = { type: 'chariot', side: 'black' };
  board[0][1] = { type: 'horse', side: 'black' };
  board[0][2] = { type: 'elephant', side: 'black' };
  board[0][3] = { type: 'advisor', side: 'black' };
  board[0][4] = { type: 'general', side: 'black' };
  board[0][5] = { type: 'advisor', side: 'black' };
  board[0][6] = { type: 'elephant', side: 'black' };
  board[0][7] = { type: 'horse', side: 'black' };
  board[0][8] = { type: 'chariot', side: 'black' };
  board[2][1] = { type: 'cannon', side: 'black' };
  board[2][7] = { type: 'cannon', side: 'black' };
  board[3][0] = { type: 'soldier', side: 'black' };
  board[3][2] = { type: 'soldier', side: 'black' };
  board[3][4] = { type: 'soldier', side: 'black' };
  board[3][6] = { type: 'soldier', side: 'black' };
  board[3][8] = { type: 'soldier', side: 'black' };

  return board;
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function isInsidePalace(row: number, col: number, side: Side): boolean {
  if (col < 3 || col > 5) return false;
  if (side === 'red') return row >= 7 && row <= 9;
  return row >= 0 && row <= 2;
}

function isOnOwnSide(row: number, side: Side): boolean {
  if (side === 'red') return row >= 5 && row <= 9;
  return row >= 0 && row <= 4;
}

function findGeneral(board: Board, side: Side): Position | null {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board[r][c];
      if (p && p.type === 'general' && p.side === side) return { row: r, col: c };
    }
  }
  return null;
}

function getPseudoLegalMoves(board: Board, from: Position): Position[] {
  const piece = board[from.row][from.col];
  if (!piece) return [];
  const moves: Position[] = [];
  const { row, col } = from;
  const side = piece.side;

  switch (piece.type) {
    case 'general': {
      const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
      for (const [dr, dc] of dirs) {
        const nr = row + dr, nc = col + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && isInsidePalace(nr, nc, side)) {
          const target = board[nr][nc];
          if (!target || target.side !== side) moves.push({ row: nr, col: nc });
        }
      }
      break;
    }
    case 'advisor': {
      const dirs = [[1,1],[1,-1],[-1,1],[-1,-1]];
      for (const [dr, dc] of dirs) {
        const nr = row + dr, nc = col + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && isInsidePalace(nr, nc, side)) {
          const target = board[nr][nc];
          if (!target || target.side !== side) moves.push({ row: nr, col: nc });
        }
      }
      break;
    }
    case 'elephant': {
      const dirs = [[2,2],[2,-2],[-2,2],[-2,-2]];
      const blocks = [[1,1],[1,-1],[-1,1],[-1,-1]];
      for (let i = 0; i < dirs.length; i++) {
        const [dr, dc] = dirs[i];
        const [br, bc] = blocks[i];
        const nr = row + dr, nc = col + dc;
        const blockR = row + br, blockC = col + bc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && isOnOwnSide(nr, side)) {
          if (!board[blockR][blockC]) {
            const target = board[nr][nc];
            if (!target || target.side !== side) moves.push({ row: nr, col: nc });
          }
        }
      }
      break;
    }
    case 'horse': {
      const jumps = [
        { block: [-1, 0], moves: [[-2, -1], [-2, 1]] },
        { block: [1, 0], moves: [[2, -1], [2, 1]] },
        { block: [0, -1], moves: [[-1, -2], [1, -2]] },
        { block: [0, 1], moves: [[-1, 2], [1, 2]] },
      ];
      for (const j of jumps) {
        const br = row + j.block[0], bc = col + j.block[1];
        if (br >= 0 && br < ROWS && bc >= 0 && bc < COLS && !board[br][bc]) {
          for (const [dr, dc] of j.moves) {
            const nr = row + dr, nc = col + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
              const target = board[nr][nc];
              if (!target || target.side !== side) moves.push({ row: nr, col: nc });
            }
          }
        }
      }
      break;
    }
    case 'chariot': {
      const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
      for (const [dr, dc] of dirs) {
        let nr = row + dr, nc = col + dc;
        while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
          const target = board[nr][nc];
          if (!target) {
            moves.push({ row: nr, col: nc });
          } else {
            if (target.side !== side) moves.push({ row: nr, col: nc });
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }
    case 'cannon': {
      const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
      for (const [dr, dc] of dirs) {
        let nr = row + dr, nc = col + dc;
        let jumped = false;
        while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
          const target = board[nr][nc];
          if (!jumped) {
            if (!target) {
              moves.push({ row: nr, col: nc });
            } else {
              jumped = true;
            }
          } else {
            if (target) {
              if (target.side !== side) moves.push({ row: nr, col: nc });
              break;
            }
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }
    case 'soldier': {
      const forward = side === 'red' ? -1 : 1;
      const crossedRiver = !isOnOwnSide(row, side);
      const nr = row + forward;
      if (nr >= 0 && nr < ROWS) {
        const target = board[nr][col];
        if (!target || target.side !== side) moves.push({ row: nr, col });
      }
      if (crossedRiver) {
        for (const dc of [-1, 1]) {
          const nc = col + dc;
          if (nc >= 0 && nc < COLS) {
            const target = board[row][nc];
            if (!target || target.side !== side) moves.push({ row, col: nc });
          }
        }
      }
      break;
    }
  }
  return moves;
}

function isInCheck(board: Board, side: Side): boolean {
  const generalPos = findGeneral(board, side);
  if (!generalPos) return true;
  const opponent: Side = side === 'red' ? 'black' : 'red';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board[r][c];
      if (p && p.side === opponent) {
        const moves = getPseudoLegalMoves(board, { row: r, col: c });
        if (moves.some(m => m.row === generalPos.row && m.col === generalPos.col)) return true;
      }
    }
  }
  // Flying general rule
  const opponentGeneral = findGeneral(board, opponent);
  if (opponentGeneral && generalPos.col === opponentGeneral.col) {
    const minR = Math.min(generalPos.row, opponentGeneral.row);
    const maxR = Math.max(generalPos.row, opponentGeneral.row);
    let blocked = false;
    for (let r = minR + 1; r < maxR; r++) {
      if (board[r][generalPos.col]) { blocked = true; break; }
    }
    if (!blocked) return true;
  }
  return false;
}

function makeMove(board: Board, from: Position, to: Position): Board {
  const newBoard = cloneBoard(board);
  newBoard[to.row][to.col] = newBoard[from.row][from.col];
  newBoard[from.row][from.col] = null;
  return newBoard;
}

function isLegalMove(board: Board, from: Position, to: Position, side: Side): boolean {
  const newBoard = makeMove(board, from, to);
  return !isInCheck(newBoard, side);
}

function getAllLegalMoves(board: Board, side: Side): { from: Position; to: Position }[] {
  const result: { from: Position; to: Position }[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board[r][c];
      if (p && p.side === side) {
        const from = { row: r, col: c };
        const pseudoMoves = getPseudoLegalMoves(board, from);
        for (const to of pseudoMoves) {
          if (isLegalMove(board, from, to, side)) {
            result.push({ from, to });
          }
        }
      }
    }
  }
  return result;
}

const pieceSymbols: Record<string, Record<Side, string>> = {
  general: { red: '\u5E25', black: '\u5C07' },
  advisor: { red: '\u4ED5', black: '\u58EB' },
  elephant: { red: '\u76F8', black: '\u8C61' },
  horse: { red: '\u99AC', black: '\u99AC' },
  chariot: { red: '\u8ECA', black: '\u8ECA' },
  cannon: { red: '\u70AE', black: '\u7832' },
  soldier: { red: '\u5175', black: '\u5352' },
};

function XiangqiGame() {
  const [gameState, setGameState] = useState<GameState>({
    board: createInitialBoard(),
    currentTurn: 'red',
    selectedPosition: null,
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    message: "Red's turn",
  });

  const handleNewGame = useCallback(() => {
    setGameState({
      board: createInitialBoard(),
      currentTurn: 'red',
      selectedPosition: null,
      isCheck: false,
      isCheckmate: false,
      isStalemate: false,
      gameOver: false,
      message: "Red's turn",
    });
  }, []);

  const handleCellClick = useCallback((row: number, col: number) => {
    setGameState(prev => {
      if (prev.gameOver) return prev;

      const { board, currentTurn, selectedPosition } = prev;
      const clickedPiece = board[row][col];

      if (selectedPosition) {
        // A piece is already selected
        if (clickedPiece && clickedPiece.side === currentTurn) {
          // Select a different own piece
          return { ...prev, selectedPosition: { row, col } };
        }

        // Try to move
        const from = selectedPosition;
        const to = { row, col };
        const pseudoMoves = getPseudoLegalMoves(board, from);
        const isValidTarget = pseudoMoves.some(m => m.row === row && m.col === col);

        if (!isValidTarget) {
          return { ...prev, selectedPosition: null };
        }

        if (!isLegalMove(board, from, to, currentTurn)) {
          // Move leaves own general in check - prevent move
          return { ...prev, message: 'Illegal move: leaves your General in check!' };
        }

        const newBoard = makeMove(board, from, to);
        const nextTurn: Side = currentTurn === 'red' ? 'black' : 'red';
        const opponentInCheck = isInCheck(newBoard, nextTurn);
        const legalMoves = getAllLegalMoves(newBoard, nextTurn);

        if (legalMoves.length === 0) {
          if (opponentInCheck) {
            return {
              board: newBoard,
              currentTurn: nextTurn,
              selectedPosition: null,
              isCheck: true,
              isCheckmate: true,
              isStalemate: false,
              gameOver: true,
              message: `Checkmate! ${currentTurn === 'red' ? 'Red' : 'Black'} wins!`,
            };
          } else {
            return {
              board: newBoard,
              currentTurn: nextTurn,
              selectedPosition: null,
              isCheck: false,
              isCheckmate: false,
              isStalemate: true,
              gameOver: true,
              message: 'Stalemate! The game is a draw.',
            };
          }
        }

        return {
          board: newBoard,
          currentTurn: nextTurn,
          selectedPosition: null,
          isCheck: opponentInCheck,
          isCheckmate: false,
          isStalemate: false,
          gameOver: false,
          message: opponentInCheck
            ? `${nextTurn === 'red' ? 'Red' : 'Black'} is in Check! ${nextTurn === 'red' ? 'Red' : 'Black'}'s turn`
            : `${nextTurn === 'red' ? 'Red' : 'Black'}'s turn`,
        };
      } else {
        // No piece selected
        if (clickedPiece && clickedPiece.side === currentTurn) {
          return { ...prev, selectedPosition: { row, col } };
        }
        return prev;
      }
    });
  }, []);

  const { board, selectedPosition, message, isCheck, gameOver } = gameState;

  return {
    type: 'div',
    props: {
      className: 'xiangqi-game',
      children: [
        {
          type: 'div',
          props: {
            className: 'game-header',
            children: [
              {
                type: 'h1',
                props: { children: 'Xiangqi (Chinese Chess)' },
              },
              {
                type: 'p',
                props: {
                  className: isCheck ? 'check-message' : 'status-message',
                  children: message,
                },
              },
              {
                type: 'button',
                props: {
                  onClick: handleNewGame,
                  children: 'New Game',
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            className: 'board',
            children: board.map((row: (Piece | null)[], rIdx: number) => ({
              type: 'div',
              props: {
                className: 'board-row',
                key: rIdx,
                children: row.map((cell: Piece | null, cIdx: number) => {
                  const isSelected = selectedPosition && selectedPosition.row === rIdx && selectedPosition.col === cIdx;
                  return {
                    type: 'div',
                    props: {
                      className: `cell${isSelected ? ' selected' : ''}${cell ? ` piece-${cell.side}` : ''}`,
                      key: cIdx,
                      onClick: () => handleCellClick(rIdx, cIdx),
                      children: cell ? pieceSymbols[cell.type][cell.side] : '',
                    },
                  };
                }),
              },
            })),
          },
        },
      ],
    },
  };
}

XiangqiGame.displayName = 'XiangqiGame';

export default XiangqiGame;