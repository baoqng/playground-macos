// bloom-deps:
import { Color, PieceType } from './types';

const PROMOTION_PIECES: PieceType[] = [
  PieceType.Queen,
  PieceType.Rook,
  PieceType.Bishop,
  PieceType.Knight,
];

const PIECE_UNICODE: Record<Color, Record<PieceType, string>> = {
  [Color.White]: {
    [PieceType.Queen]: '♕',
    [PieceType.Rook]: '♖',
    [PieceType.Bishop]: '♗',
    [PieceType.Knight]: '♘',
    [PieceType.King]: '♔',
    [PieceType.Pawn]: '♙',
  },
  [Color.Black]: {
    [PieceType.Queen]: '♛',
    [PieceType.Rook]: '♜',
    [PieceType.Bishop]: '♝',
    [PieceType.Knight]: '♞',
    [PieceType.King]: '♚',
    [PieceType.Pawn]: '♟',
  },
};

const PIECE_LABEL: Record<PieceType, string> = {
  [PieceType.Queen]: 'Queen',
  [PieceType.Rook]: 'Rook',
  [PieceType.Bishop]: 'Bishop',
  [PieceType.Knight]: 'Knight',
  [PieceType.King]: 'King',
  [PieceType.Pawn]: 'Pawn',
};

function removeModal(overlay: HTMLElement): void {
  try {
    if (typeof document !== 'undefined' && document.body && document.body.contains(overlay)) {
      document.body.removeChild(overlay);
    }
  } catch (err) {
    console.error('[promotionDialog] Failed to remove modal overlay:', err);
    throw err;
  }
}

export function showPromotionDialog(
  color: Color,
  callback: (pieceType: PieceType) => void
): void {
  if (typeof color !== 'string' || (color !== Color.White && color !== Color.Black)) {
    throw new TypeError(`showPromotionDialog: invalid color value "${color}"`);
  }
  if (typeof callback !== 'function') {
    throw new TypeError('showPromotionDialog: callback must be a function');
  }

  const dialogId = 'promotion-dialog-' + Math.random().toString(36).slice(2);
  const overlayId = 'promotion-overlay-' + Math.random().toString(36).slice(2);

  const overlay = document.createElement('div');
  overlay.id = overlayId;
  overlay.className = 'promotion-overlay';

  Object.assign(overlay.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: '9999',
  });

  const dialog = document.createElement('div');
  dialog.id = dialogId;
  dialog.className = 'promotion-dialog';

  Object.assign(dialog.style, {
    backgroundColor: '#f0d9b5',
    border: '3px solid #b58863',
    borderRadius: '8px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    minWidth: '280px',
  });

  const title = document.createElement('h2');
  title.id = 'promotion-title-' + Math.random().toString(36).slice(2);
  title.className = 'promotion-title';
  title.textContent = `${color} Pawn Promotion`;

  Object.assign(title.style, {
    margin: '0 0 8px 0',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#3d2b1f',
    fontFamily: 'serif',
  });

  dialog.appendChild(title);

  const optionsRow = document.createElement('div');
  optionsRow.id = 'promotion-options-' + Math.random().toString(36).slice(2);
  optionsRow.className = 'promotion-options';

  Object.assign(optionsRow.style, {
    display: 'flex',
    flexDirection: 'row',
    gap: '12px',
    justifyContent: 'center',
    alignItems: 'center',
  });

  for (const pieceType of PROMOTION_PIECES) {
    const btn = document.createElement('button');
    btn.id = `promotion-btn-${pieceType.toLowerCase()}-` + Math.random().toString(36).slice(2);
    btn.className = `promotion-option promotion-option-${pieceType.toLowerCase()}`;
    btn.setAttribute('data-piece-type', pieceType);
    btn.setAttribute('aria-label', `Promote to ${PIECE_LABEL[pieceType]}`);

    Object.assign(btn.style, {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: '64px',
      height: '72px',
      fontSize: '40px',
      lineHeight: '1',
      cursor: 'pointer',
      border: '2px solid #b58863',
      borderRadius: '6px',
      backgroundColor: color === Color.White ? '#ffffff' : '#3d2b1f',
      color: color === Color.White ? '#000000' : '#ffffff',
      padding: '4px',
      transition: 'background-color 0.15s, transform 0.1s',
    });

    const pieceSymbol = document.createElement('span');
    pieceSymbol.className = 'promotion-piece-symbol';
    pieceSymbol.textContent = PIECE_UNICODE[color][pieceType];

    const pieceLabel = document.createElement('span');
    pieceLabel.className = 'promotion-piece-label';
    pieceLabel.textContent = PIECE_LABEL[pieceType];

    Object.assign(pieceLabel.style, {
      fontSize: '11px',
      marginTop: '4px',
      fontFamily: 'sans-serif',
    });

    btn.appendChild(pieceSymbol);
    btn.appendChild(pieceLabel);

    btn.addEventListener('mouseover', () => {
      btn.style.backgroundColor = color === Color.White ? '#ffe0a0' : '#6b4c30';
      btn.style.transform = 'scale(1.08)';
    });

    btn.addEventListener('mouseout', () => {
      btn.style.backgroundColor = color === Color.White ? '#ffffff' : '#3d2b1f';
      btn.style.transform = 'scale(1)';
    });

    btn.addEventListener('click', () => {
      try {
        removeModal(overlay);
        callback(pieceType);
      } catch (err) {
        console.error('[promotionDialog] Error during promotion callback execution:', err);
        throw err;
      }
    });

    optionsRow.appendChild(btn);
  }

  dialog.appendChild(optionsRow);
  overlay.appendChild(dialog);

  overlay.addEventListener('click', (event: MouseEvent) => {
    if (event.target === overlay) {
      // Do not close on backdrop click — player must choose a piece
      event.stopPropagation();
    }
  });

  try {
    document.body.appendChild(overlay);
  } catch (err) {
    console.error('[promotionDialog] Failed to append modal to document body:', err);
    throw err;
  }
}