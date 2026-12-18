// smoke.test.js - Xiangqi game logic module

// Types:
// Piece: { type: string, color: string } | null
// Position: { row: number, col: number }
// Move: { from: Position, to: Position }
// Board: (Piece | null)[][]
// GameState: { board, activeColor, isCheck, isCheckmate, isStalemate, gameOver, gameOverMessage }

export function createInitialBoard() {
  const board = [];
  for (let r = 0; r < 10; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      row.push(null);
    }
    board.push(row);
  }

  // Black pieces (top, rows 0-4)
  // Row 0: chariot, horse, elephant, advisor, general, advisor, elephant, horse, chariot
  board[0][0] = { type: 'chariot', color: 'black' };
  board[0][1] = { type: 'horse', color: 'black' };
  board[0][2] = { type: 'elephant', color: 'black' };
  board[0][3] = { type: 'advisor', color: 'black' };
  board[0][4] = { type: 'general', color: 'black' };
  board[0][5] = { type: 'advisor', color: 'black' };
  board[0][6] = { type: 'elephant', color: 'black' };
  board[0][7] = { type: 'horse', color: 'black' };
  board[0][8] = { type: 'chariot', color: 'black' };

  // Row 2: cannons
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3: soldiers
  board[3][0] = { type: 'soldier', color: 'black' };
  board[3][2] = { type: 'soldier', color: 'black' };
  board[3][4] = { type: 'soldier', color: 'black' };
  board[3][6] = { type: 'soldier', color: 'black' };
  board[3][8] = { type: 'soldier', color: 'black' };

  // Red pieces (bottom, rows 5-9)
  // Row 6: soldiers
  board[6][0] = { type: 'soldier', color: 'red' };
  board[6][2] = { type: 'soldier', color: 'red' };
  board[6][4] = { type: 'soldier', color: 'red' };
  board[6][6] = { type: 'soldier', color: 'red' };
  board[6][8] = { type: 'soldier', color: 'red' };

  // Row 7: cannons
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 9: chariot, horse, elephant, advisor, general, advisor, elephant, horse, chariot
  board[9][0] = { type: 'chariot', color: 'red' };
  board[9][1] = { type: 'horse', color: 'red' };
  board[9][2] = { type: 'elephant', color: 'red' };
  board[9][3] = { type: 'advisor', color: 'red' };
  board[9][4] = { type: 'general', color: 'red' };
  board[9][5] = { type: 'advisor', color: 'red' };
  board[9][6] = { type: 'elephant', color: 'red' };
  board[9][7] = { type: 'horse', color: 'red' };
  board[9][8] = { type: 'chariot', color: 'red' };

  return board;
}

export function createInitialState() {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    gameOverMessage: ''
  };
}

export function getPieceSymbol(piece) {
  if (!piece) return '';
  const symbols = {
    general: { red: '\u5E25', black: '\u5C07' },
    advisor: { red: '\u4ED5', black: '\u58EB' },
    elephant: { red: '\u76F8', black: '\u8C61' },
    horse: { red: '\u99AC', black: '\u99AC' },
    chariot: { red: '\u8ECA', black: '\u8ECA' },
    cannon: { red: '\u70AE', black: '\u7832' },
    soldier: { red: '\u5175', black: '\u5352' }
  };
  const entry = symbols[piece.type];
  if (!entry) return '';
  return entry[piece.color] || '';
}

export function findGeneral(board, color) {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.type === 'general' && p.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return { row: -1, col: -1 };
}

export function applyMove(board, move) {
  const newBoard = board.map(row => row.slice());
  const piece = newBoard[move.from.row][move.from.col];
  newBoard[move.from.row][move.from.col] = null;
  newBoard[move.to.row][move.to.col] = piece;
  return newBoard;
}

function inBounds(row, col) {
  return row >= 0 && row < 10 && col >= 0 && col < 9;
}

function inPalace(row, col, color) {
  if (color === 'red') {
    return row >= 7 && row <= 9 && col >= 3 && col <= 5;
  } else {
    return row >= 0 && row <= 2 && col >= 3 && col <= 5;
  }
}

function onOwnSide(row, color) {
  if (color === 'red') return row >= 5;
  return row <= 4;
}

export function isFlyingGeneral(board) {
  const redGen = findGeneral(board, 'red');
  const blackGen = findGeneral(board, 'black');
  if (redGen.col !== blackGen.col) return false;
  // Check if there are any pieces between them on the same column
  const minRow = Math.min(redGen.row, blackGen.row);
  const maxRow = Math.max(redGen.row, blackGen.row);
  for (let r = minRow + 1; r < maxRow; r++) {
    if (board[r][redGen.col] !== null) return false;
  }
  return true;
}

export function getPieceMoves(board, pos) {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];

  const moves = [];
  const { type, color } = piece;
  const r = pos.row;
  const c = pos.col;

  if (type === 'general') {
    const deltas = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of deltas) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && inPalace(nr, nc, color)) {
        const target = board[nr][nc];
        if (!target || target.color !== color) {
          moves.push({ row: nr, col: nc });
        }
      }
    }
  } else if (type === 'advisor') {
    const deltas = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of deltas) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && inPalace(nr, nc, color)) {
        const target = board[nr][nc];
        if (!target || target.color !== color) {
          moves.push({ row: nr, col: nc });
        }
      }
    }
  } else if (type === 'elephant') {
    const deltas = [[-2,-2],[-2,2],[2,-2],[2,2]];
    const blocking = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (let i = 0; i < deltas.length; i++) {
      const [dr, dc] = deltas[i];
      const [br, bc] = blocking[i];
      const nr = r + dr;
      const nc = c + dc;
      const blockR = r + br;
      const blockC = c + bc;
      if (inBounds(nr, nc) && onOwnSide(nr, color)) {
        if (board[blockR][blockC] === null) {
          const target = board[nr][nc];
          if (!target || target.color !== color) {
            moves.push({ row: nr, col: nc });
          }
        }
      }
    }
  } else if (type === 'horse') {
    const horseMoves = [
      { dr: -2, dc: -1, br: -1, bc: 0 },
      { dr: -2, dc: 1, br: -1, bc: 0 },
      { dr: 2, dc: -1, br: 1, bc: 0 },
      { dr: 2, dc: 1, br: 1, bc: 0 },
      { dr: -1, dc: -2, br: 0, bc: -1 },
      { dr: -1, dc: 2, br: 0, bc: 1 },
      { dr: 1, dc: -2, br: 0, bc: -1 },
      { dr: 1, dc: 2, br: 0, bc: 1 }
    ];
    for (const hm of horseMoves) {
      const nr = r + hm.dr;
      const nc = c + hm.dc;
      const blockR = r + hm.br;
      const blockC = c + hm.bc;
      if (inBounds(nr, nc) && inBounds(blockR, blockC)) {
        if (board[blockR][blockC] === null) {
          const target = board[nr][nc];
          if (!target || target.color !== color) {
            moves.push({ row: nr, col: nc });
          }
        }
      }
    }
  } else if (type === 'chariot') {
    const directions = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of directions) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (target === null) {
          moves.push({ row: nr, col: nc });
        } else {
          if (target.color !== color) {
            moves.push({ row: nr, col: nc });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (type === 'cannon') {
    const directions = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of directions) {
      let nr = r + dr;
      let nc = c + dc;
      let jumped = false;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!jumped) {
          if (target === null) {
            moves.push({ row: nr, col: nc });
          } else {
            jumped = true;
          }
        } else {
          if (target !== null) {
            if (target.color !== color) {
              moves.push({ row: nr, col: nc });
            }
            break;
          }
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (type === 'soldier') {
    if (color === 'red') {
      // Red soldiers move up (decreasing row)
      if (inBounds(r - 1, c)) {
        const target = board[r - 1][c];
        if (!target || target.color !== color) {
          moves.push({ row: r - 1, col: c });
        }
      }
      // After crossing river (row <= 4), can also move sideways
      if (r <= 4) {
        for (const dc of [-1, 1]) {
          if (inBounds(r, c + dc)) {
            const target = board[r][c + dc];
            if (!target || target.color !== color) {
              moves.push({ row: r, col: c + dc });
            }
          }
        }
      }
    } else {
      // Black soldiers move down (increasing row)
      if (inBounds(r + 1, c)) {
        const target = board[r + 1][c];
        if (!target || target.color !== color) {
          moves.push({ row: r + 1, col: c });
        }
      }
      // After crossing river (row >= 5), can also move sideways
      if (r >= 5) {
        for (const dc of [-1, 1]) {
          if (inBounds(r, c + dc)) {
            const target = board[r][c + dc];
            if (!target || target.color !== color) {
              moves.push({ row: r, col: c + dc });
            }
          }
        }
      }
    }
  }

  return moves;
}

export function isInCheck(board, color) {
  const genPos = findGeneral(board, color);
  if (genPos.row === -1) return true;
  const opponent = color === 'red' ? 'black' : 'red';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.color === opponent) {
        const pMoves = getPieceMoves(board, { row: r, col: c });
        for (const m of pMoves) {
          if (m.row === genPos.row && m.col === genPos.col) {
            return true;
          }
        }
      }
    }
  }
  // Also check flying general
  if (isFlyingGeneral(board)) return true;
  return false;
}

export function isMoveLegal(board, move, color) {
  const piece = board[move.from.row][move.from.col];
  if (!piece || piece.color !== color) return false;

  // Check the move is in the piece's possible moves
  const possibleTargets = getPieceMoves(board, move.from);
  let found = false;
  for (const t of possibleTargets) {
    if (t.row === move.to.row && t.col === move.to.col) {
      found = true;
      break;
    }
  }
  if (!found) return false;

  // Apply the move and check if own general is in check
  const newBoard = applyMove(board, move);
  if (isInCheck(newBoard, color)) return false;

  return true;
}

export function getLegalMoves(board, pos) {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];

  const targets = getPieceMoves(board, pos);
  const legal = [];
  for (const t of targets) {
    const move = { from: pos, to: t };
    if (isMoveLegal(board, move, piece.color)) {
      legal.push(move);
    }
  }
  return legal;
}

export function getAllLegalMoves(board, color) {
  const allMoves = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p && p.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c });
        for (const m of moves) {
          allMoves.push(m);
        }
      }
    }
  }
  return allMoves;
}

export function checkGameOver(board, color) {
  const moves = getAllLegalMoves(board, color);
  if (moves.length > 0) {
    return { isCheckmate: false, isStalemate: false, gameOverMessage: '' };
  }
  if (isInCheck(board, color)) {
    const winner = color === 'red' ? 'Black' : 'Red';
    return { isCheckmate: true, isStalemate: false, gameOverMessage: winner + ' wins by checkmate!' };
  }
  return { isCheckmate: false, isStalemate: true, gameOverMessage: 'Stalemate!' };
}