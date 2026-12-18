export function createInitialState() {
  const board = [];
  for (let r = 0; r < 10; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      row.push(null);
    }
    board.push(row);
  }

  const backRankTypes = ['chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot'];

  // Black back rank - row 0
  for (let c = 0; c < 9; c++) {
    board[0][c] = { color: 'black', type: backRankTypes[c] };
  }

  // Red back rank - row 9
  for (let c = 0; c < 9; c++) {
    board[9][c] = { color: 'red', type: backRankTypes[c] };
  }

  // Black cannons - row 2, cols 1 and 7
  board[2][1] = { color: 'black', type: 'cannon' };
  board[2][7] = { color: 'black', type: 'cannon' };

  // Red cannons - row 7, cols 1 and 7
  board[7][1] = { color: 'red', type: 'cannon' };
  board[7][7] = { color: 'red', type: 'cannon' };

  // Black soldiers - row 3, cols 0, 2, 4, 6, 8
  for (const c of [0, 2, 4, 6, 8]) {
    board[3][c] = { color: 'black', type: 'soldier' };
  }

  // Red soldiers - row 6, cols 0, 2, 4, 6, 8
  for (const c of [0, 2, 4, 6, 8]) {
    board[6][c] = { color: 'red', type: 'soldier' };
  }

  return {
    board: board,
    activeColor: 'red',
    gameOver: false,
    winner: null,
    inCheck: null
  };
}