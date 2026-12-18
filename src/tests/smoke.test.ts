export function createInitialState() {
  const board = [];
  for (let r = 0; r < 10; r++) {
    const row = new Array(9).fill(null);
    board.push(row);
  }

  const backRank = ['chariot', 'horse', 'elephant', 'advisor', 'general', 'advisor', 'elephant', 'horse', 'chariot'];

  // Black back rank (row 0)
  for (let c = 0; c < 9; c++) {
    board[0][c] = { type: backRank[c], color: 'black' };
  }

  // Red back rank (row 9)
  for (let c = 0; c < 9; c++) {
    board[9][c] = { type: backRank[c], color: 'red' };
  }

  // Black cannons (row 2, cols 1 and 7)
  board[2][1] = { type: 'cannon', color: 'black' };
  board[2][7] = { type: 'cannon', color: 'black' };

  // Red cannons (row 7, cols 1 and 7)
  board[7][1] = { type: 'cannon', color: 'red' };
  board[7][7] = { type: 'cannon', color: 'red' };

  // Black soldiers (row 3, even columns)
  for (let c = 0; c < 9; c += 2) {
    board[3][c] = { type: 'soldier', color: 'black' };
  }

  // Red soldiers (row 6, even columns)
  for (let c = 0; c < 9; c += 2) {
    board[6][c] = { type: 'soldier', color: 'red' };
  }

  return {
    board,
    activeColor: 'red',
    gameOver: false,
    gameResult: null,
    redInCheck: false,
    blackInCheck: false
  };
}