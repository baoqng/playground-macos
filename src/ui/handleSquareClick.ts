import { BoardState, Position, Move, GameStatus } from '../types';
import { generateLegalMoves } from '../moves/generateLegalMoves';
import { applyMove } from '../moves/applyMove';
import { getGameStatus } from '../detection/getGameStatus';

export function handleSquareClick(
  row: number,
  col: number,
  gameState: {
    state: BoardState;
    selectedPos: Position | null;
    legalMovesForSelected: Move[];
    status: GameStatus;
  },
  callbacks: {
    onStateChange: (newState: BoardState) => void;
    onSelectionChange: (pos: Position | null, moves: Move[]) => void;
    onStatusChange: (status: GameStatus) => void;
  }
): void {
  try {
    if (gameState.status === GameStatus.CHECKMATE || gameState.status === GameStatus.STALEMATE) {
      return;
    }

    const { state, selectedPos, legalMovesForSelected } = gameState;
    const { onStateChange, onSelectionChange, onStatusChange } = callbacks;
    const board = state.board;
    const activeColor = state.activeColor;

    if (selectedPos === null) {
      const piece = board[row]?.[col];
      if (piece !== null && piece !== undefined && piece.color === activeColor) {
        const pos: Position = { row, col };
        let legalMoves: Move[] = [];
        try {
          legalMoves = generateLegalMoves(state).filter(
            (m) => m.from.row === row && m.from.col === col
          );
        } catch {
          legalMoves = [];
        }
        onSelectionChange(pos, legalMoves);
      }
      return;
    }

    const legalDestinationMove = legalMovesForSelected.find(
      (m) => m.to.row === row && m.to.col === col
    );

    if (legalDestinationMove !== undefined) {
      const newState = applyMove(state, legalDestinationMove);
      const newStatus = getGameStatus(newState);
      onStateChange(newState);
      onStatusChange(newStatus);
      onSelectionChange(null, []);
      return;
    }

    const clickedPiece = board[row]?.[col];
    if (clickedPiece !== null && clickedPiece !== undefined && clickedPiece.color === activeColor) {
      const pos: Position = { row, col };
      let legalMoves: Move[] = [];
      try {
        legalMoves = generateLegalMoves(state).filter(
          (m) => m.from.row === row && m.from.col === col
        );
      } catch {
        legalMoves = [];
      }
      onSelectionChange(pos, legalMoves);
      return;
    }

    onSelectionChange(null, []);
  } catch {
    // per @throws: does not throw; returns silently on invalid input
  }
}