// bloom-deps:
import { Color, PieceType } from '../types';

export function renderPromotionModal(
  container: HTMLElement,
  color: Color,
  onSelect: (pieceType: PieceType) => void
): void {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('container must be a valid DOM element');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError("color must be either 'white' or 'black'");
  }
  if (typeof onSelect !== 'function') {
    throw new TypeError('onSelect must be a function');
  }

  const pieces: { type: PieceType; label: string; symbol: string }[] = [
    { type: 'queen', label: 'Queen', symbol: color === 'white' ? '♕' : '♛' },
    { type: 'rook', label: 'Rook', symbol: color === 'white' ? '♖' : '♜' },
    { type: 'bishop', label: 'Bishop', symbol: color === 'white' ? '♗' : '♝' },
    { type: 'knight', label: 'Knight', symbol: color === 'white' ? '♘' : '♞' },
  ];

  const modalId = 'promotion-modal-' + Math.random().toString(36).slice(2);

  const overlay = document.createElement('div');
  overlay.id = modalId;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Pawn Promotion - Select a piece');

  overlay.style.cssText = [
    'position: fixed',
    'top: 0',
    'left: 0',
    'width: 100%',
    'height: 100%',
    'background-color: rgba(0, 0, 0, 0.6)',
    'display: flex',
    'align-items: center',
    'justify-content: center',
    'z-index: 9999',
  ].join('; ');

  const modal = document.createElement('div');
  modal.style.cssText = [
    'background-color: #fff',
    'border-radius: 8px',
    'padding: 24px',
    'box-shadow: 0 4px 32px rgba(0,0,0,0.4)',
    'display: flex',
    'flex-direction: column',
    'align-items: center',
    'gap: 16px',
    'min-width: 240px',
  ].join('; ');

  const title = document.createElement('h2');
  title.textContent = `Promote Pawn (${color.charAt(0).toUpperCase() + color.slice(1)})`;
  title.style.cssText = [
    'margin: 0',
    'font-size: 1.1rem',
    'font-weight: bold',
    `color: ${color === 'white' ? '#333' : '#111'}`,
    'text-align: center',
  ].join('; ');
  modal.appendChild(title);

  const buttonsContainer = document.createElement('div');
  buttonsContainer.style.cssText = [
    'display: flex',
    'flex-direction: row',
    'gap: 12px',
    'justify-content: center',
  ].join('; ');

  let selected = false;

  pieces.forEach(({ type, label, symbol }) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', label);
    button.setAttribute('data-piece-type', type);

    button.style.cssText = [
      'display: flex',
      'flex-direction: column',
      'align-items: center',
      'justify-content: center',
      'width: 64px',
      'height: 72px',
      'font-size: 2rem',
      'cursor: pointer',
      'border: 2px solid #ccc',
      'border-radius: 6px',
      `background-color: ${color === 'white' ? '#f9f9f9' : '#2c2c2c'}`,
      `color: ${color === 'white' ? '#111' : '#eee'}`,
      'transition: background-color 0.15s, border-color 0.15s',
      'padding: 4px',
    ].join('; ');

    const symbolSpan = document.createElement('span');
    symbolSpan.textContent = symbol;
    symbolSpan.setAttribute('aria-hidden', 'true');

    const labelSpan = document.createElement('span');
    labelSpan.textContent = label;
    labelSpan.style.cssText = [
      'font-size: 0.65rem',
      'margin-top: 4px',
      `color: ${color === 'white' ? '#333' : '#ddd'}`,
    ].join('; ');

    button.appendChild(symbolSpan);
    button.appendChild(labelSpan);

    button.addEventListener('mouseenter', () => {
      button.style.borderColor = '#4a90d9';
      button.style.backgroundColor = color === 'white' ? '#e8f0fe' : '#3a3a5c';
    });

    button.addEventListener('mouseleave', () => {
      button.style.borderColor = '#ccc';
      button.style.backgroundColor = color === 'white' ? '#f9f9f9' : '#2c2c2c';
    });

    button.addEventListener('click', () => {
      if (selected) return;
      selected = true;

      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }

      onSelect(type);
    });

    buttonsContainer.appendChild(button);
  });

  modal.appendChild(buttonsContainer);
  overlay.appendChild(modal);
  container.appendChild(overlay);
}