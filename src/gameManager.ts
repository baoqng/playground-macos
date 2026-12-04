// bloom-deps:
import { Position, GameState, Move, Color } from './types';
import { createInitialGameState } from './types';
import { getLegalMoves, getAllLegalMoves, isKingInCheck, applyMove } from './gameLogic';

export class GameManager {
  private state: GameState;
  private selectedSquare: Position | null = null;
  private legalMovesForSelected: Move[] = [];
  private stateChangeCallbacks: Array<(state: GameState) => void> = [];

  constructor() {
    this.state = createInitialGameState();
  }

  getState(): GameState {
    return this.state;
  }

  onStateChange(callback: (state: GameState) => void): void {
    if (typeof callback !== 'function') {
      throw new TypeError('callback must be a function');
    }
    this.stateChangeCallbacks.push(callback);
  }

  private notifyStateChange(): void {
    for (const cb of this.stateChangeCallbacks) {
      try {
        cb(this.state);
      } catch (err) {
        console.error('Error in state change callback:', err);
        throw err;
      }
    }
  }

  getSelectedSquare(): Position | null {
    return this.selectedSquare;
  }

  getLegalMovesForSelected(): Position[] {
    return this.legalMovesForSelected.map(({ to }) => to);
  }

  selectSquare(pos: Position): void {
    if (pos === null || pos === undefined || typeof pos !== 'object') {
      throw new TypeError('pos must be a Position object');
    }
    const { row, col } = pos;
    if (typeof row !== 'number' || typeof col !== 'number') {
      throw new TypeError('pos.row and pos.col must be numbers');
    }
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      throw new Error('pos row and col must be between 0 and 7');
    }

    if (this.state.status === 'checkmate' || this.state.status === 'stalemate') {
      return;
    }

    const piece = this.state.board[row][col];

    // If a square is already selected and the new square is a legal move destination, make the move
    if (this.selectedSquare !== null) {
      const isLegalDestination = this.legalMovesForSelected.some(
        (m) => m.to.row === row && m.to.col === col
      );
      if (isLegalDestination) {
        this.makeMove(this.selectedSquare, pos);
        return;
      }
    }

    // Select new piece if it belongs to the active color
    if (piece && piece.color === this.state.activeColor) {
      this.selectedSquare = pos;
      this.legalMovesForSelected = getLegalMoves(this.state, pos);
      this.notifyStateChange();
    } else {
      // Deselect
      this.selectedSquare = null;
      this.legalMovesForSelected = [];
      this.notifyStateChange();
    }
  }

  makeMove(from: Position, to: Position): boolean {
    if (from === null || from === undefined || typeof from !== 'object') {
      throw new TypeError('from must be a Position object');
    }
    if (to === null || to === undefined || typeof to !== 'object') {
      throw new TypeError('to must be a Position object');
    }
    const { row: fromRow, col: fromCol } = from;
    const { row: toRow, col: toCol } = to;

    if (typeof fromRow !== 'number' || typeof fromCol !== 'number') {
      throw new TypeError('from.row and from.col must be numbers');
    }
    if (typeof toRow !== 'number' || typeof toCol !== 'number') {
      throw new TypeError('to.row and to.col must be numbers');
    }
    if (fromRow < 0 || fromRow > 7 || fromCol < 0 || fromCol > 7) {
      throw new Error('from position is out of bounds');
    }
    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      throw new Error('to position is out of bounds');
    }

    if (this.state.status === 'checkmate' || this.state.status === 'stalemate') {
      return false;
    }

    const piece = this.state.board[fromRow][fromCol];
    if (!piece) {
      return false;
    }

    // Guard: piece color must match active turn
    if (piece.color !== this.state.activeColor) {
      return false;
    }

    const legalMoves = getLegalMoves(this.state, from);
    const matchingMove = legalMoves.find(
      (m) => m.to.row === toRow && m.to.col === toCol
    );

    if (!matchingMove) {
      return false;
    }

    // Apply the move
    const newState = applyMove(this.state, matchingMove);

    // Determine new game status
    const nextColor: Color = newState.activeColor;
    const opponentMoves = getAllLegalMoves(newState, nextColor);

    let updatedStatus: GameState['status'];
    if (opponentMoves.length === 0) {
      if (isKingInCheck(newState.board, nextColor)) {
        updatedStatus = 'checkmate';
      } else {
        updatedStatus = 'stalemate';
      }
    } else if (isKingInCheck(newState.board, nextColor)) {
      updatedStatus = 'check';
    } else {
      updatedStatus = 'active';
    }

    this.state = {
      ...newState,
      status: updatedStatus,
    };

    // Clear selection after move
    this.selectedSquare = null;
    this.legalMovesForSelected = [];

    this.notifyStateChange();
    return true;
  }

  newGame(): void {
    this.state = createInitialGameState();
    this.selectedSquare = null;
    this.legalMovesForSelected = [];
    this.notifyStateChange();
  }
}