export const BOARD_ROWS = 10;
export const BOARD_COLS = 9;

export function createInitialBoard() {
  const board = [];
  for (let row = 0; row < BOARD_ROWS; row++) {
    const r = [];
    for (let col = 0; col < BOARD_COLS; col++) {
      r.push(null);
    }
    board.push(r);
  }

  // Row 0: Black back rank
  board[0][0] = { type: 'chariot', color: 'black' };
  board[0][1] = { type: 'horse', color: 'black' };
  board[0][2] = { type: 'elephant', color: 'black' };
  board[0][3] = { type: 'advisor', color: 'black' };
  board[0][4] = { type: 'general', color: 'black' };
  board[0][5] = { type: 'advisor', color: 'black' };
  board[0][6] = { type: 'elephant', color: 'black' };
  board[0][7] = { type: 'horse', color: 'black' };
  board[0][8] = { type: 'chariot', color: 'black' };

  // Row 2: Black cannons
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Row 3: Black soldiers
  for (const col of [0, 2, 4, 6, 8]) {
    board[3][col] = { type: 'soldier', color: 'black' };
  }

  // Row 6: Red soldiers
  for (const col of [0, 2, 4, 6, 8]) {
    board[6][col] = { type: 'soldier', color: 'red' };
  }

  // Row 7: Red cannons
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Row 9: Red back rank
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
    winner: null
  };
}