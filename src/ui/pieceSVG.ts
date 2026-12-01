// bloom-deps:
import { PieceType, PieceColor } from '../core/types';

function getColors(pieceColor: PieceColor): { fill: string; stroke: string; accent: string } {
  if (pieceColor === 'white') {
    return { fill: '#FFFFFF', stroke: '#1a1a1a', accent: '#E0E0E0' };
  } else {
    return { fill: '#1a1a1a', stroke: '#FFFFFF', accent: '#3a3a3a' };
  }
}

function wrapSVG(content: string, pieceColor: PieceColor): string {
  const { stroke } = getColors(pieceColor);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
}

function getKingSVG(pieceColor: PieceColor): string {
  const { fill, stroke, accent } = getColors(pieceColor);
  const content = `
    <g>
      <!-- Base -->
      <rect x="20" y="82" width="60" height="10" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Body -->
      <polygon points="25,82 30,45 70,45 75,82" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Collar -->
      <rect x="28" y="42" width="44" height="8" rx="2" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <!-- Cross vertical -->
      <rect x="46" y="8" width="8" height="30" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Cross horizontal -->
      <rect x="34" y="18" width="32" height="8" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Center jewel -->
      <circle cx="50" cy="22" r="4" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/>
    </g>
  `;
  return wrapSVG(content, pieceColor);
}

function getQueenSVG(pieceColor: PieceColor): string {
  const { fill, stroke, accent } = getColors(pieceColor);
  const content = `
    <g>
      <!-- Base -->
      <rect x="18" y="82" width="64" height="10" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Body -->
      <polygon points="22,82 28,48 72,48 78,82" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Collar -->
      <rect x="26" y="44" width="48" height="8" rx="2" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <!-- Crown base -->
      <rect x="28" y="30" width="44" height="16" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Crown points -->
      <polygon points="28,30 20,12 36,22" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <polygon points="50,30 50,10 50,10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <line x1="50" y1="10" x2="50" y2="30" stroke="${stroke}" stroke-width="2"/>
      <polygon points="72,30 80,12 64,22" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Crown balls -->
      <circle cx="22" cy="12" r="5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="50" cy="10" r="5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="78" cy="12" r="5" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="36" cy="22" r="4" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="64" cy="22" r="4" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/>
    </g>
  `;
  return wrapSVG(content, pieceColor);
}

function getRookSVG(pieceColor: PieceColor): string {
  const { fill, stroke, accent } = getColors(pieceColor);
  const content = `
    <g>
      <!-- Base -->
      <rect x="18" y="82" width="64" height="10" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Lower body -->
      <rect x="24" y="55" width="52" height="30" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Waist -->
      <rect x="28" y="48" width="44" height="10" rx="2" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <!-- Upper body -->
      <rect x="22" y="28" width="56" height="22" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Battlements -->
      <rect x="22" y="14" width="14" height="16" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <rect x="43" y="14" width="14" height="16" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <rect x="64" y="14" width="14" height="16" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Battlement gaps -->
      <rect x="36" y="22" width="7" height="8" rx="0" fill="${accent}" stroke="${stroke}" stroke-width="1"/>
      <rect x="57" y="22" width="7" height="8" rx="0" fill="${accent}" stroke="${stroke}" stroke-width="1"/>
    </g>
  `;
  return wrapSVG(content, pieceColor);
}

function getBishopSVG(pieceColor: PieceColor): string {
  const { fill, stroke, accent } = getColors(pieceColor);
  const content = `
    <g>
      <!-- Base -->
      <rect x="20" y="82" width="60" height="10" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Lower body -->
      <ellipse cx="50" cy="70" rx="22" ry="14" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Middle body -->
      <ellipse cx="50" cy="55" rx="14" ry="10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Collar -->
      <ellipse cx="50" cy="46" rx="12" ry="5" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <!-- Head -->
      <ellipse cx="50" cy="32" rx="10" ry="14" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Top ball -->
      <circle cx="50" cy="12" r="6" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Mitre line -->
      <line x1="40" y1="30" x2="60" y2="30" stroke="${stroke}" stroke-width="1.5"/>
      <!-- Eye slot -->
      <ellipse cx="50" cy="36" rx="6" ry="3" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/>
    </g>
  `;
  return wrapSVG(content, pieceColor);
}

function getKnightSVG(pieceColor: PieceColor): string {
  const { fill, stroke, accent } = getColors(pieceColor);
  const content = `
    <g>
      <!-- Base -->
      <rect x="18" y="82" width="64" height="10" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Body -->
      <rect x="28" y="58" width="44" height="27" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Neck -->
      <rect x="34" y="40" width="24" height="22" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Head -->
      <path d="M 32 42 Q 28 20 42 10 Q 55 5 68 15 Q 72 25 65 38 Q 58 48 46 48 Q 36 48 32 42 Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Nose / muzzle -->
      <path d="M 42 10 Q 30 14 28 28 Q 26 36 32 42"
            fill="none" stroke="${stroke}" stroke-width="2"/>
      <!-- Eye -->
      <circle cx="56" cy="20" r="4" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/>
      <circle cx="57" cy="19" r="1.5" fill="${stroke}"/>
      <!-- Mane detail -->
      <path d="M 50 10 Q 56 18 54 30" fill="none" stroke="${accent}" stroke-width="2"/>
      <path d="M 58 12 Q 63 20 60 32" fill="none" stroke="${accent}" stroke-width="2"/>
      <!-- Nostril -->
      <circle cx="36" cy="36" r="2" fill="${accent}" stroke="${stroke}" stroke-width="1"/>
    </g>
  `;
  return wrapSVG(content, pieceColor);
}

function getPawnSVG(pieceColor: PieceColor): string {
  const { fill, stroke, accent } = getColors(pieceColor);
  const content = `
    <g>
      <!-- Base -->
      <rect x="22" y="82" width="56" height="10" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Body -->
      <ellipse cx="50" cy="70" rx="20" ry="14" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Waist -->
      <ellipse cx="50" cy="55" rx="10" ry="6" fill="${accent}" stroke="${stroke}" stroke-width="2"/>
      <!-- Neck -->
      <rect x="43" y="43" width="14" height="14" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Head -->
      <circle cx="50" cy="32" r="16" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <!-- Head detail -->
      <circle cx="50" cy="32" r="8" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/>
    </g>
  `;
  return wrapSVG(content, pieceColor);
}

export function getPieceSVG(pieceType: PieceType, pieceColor: PieceColor): string {
  if (pieceType === null || pieceType === undefined) {
    throw new TypeError('pieceType must be a valid PieceType string');
  }
  if (pieceColor === null || pieceColor === undefined) {
    throw new TypeError('pieceColor must be a valid PieceColor string');
  }

  const validTypes: PieceType[] = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'];
  const validColors: PieceColor[] = ['white', 'black'];

  if (!validTypes.includes(pieceType)) {
    throw new Error(`Invalid piece type: ${pieceType}`);
  }
  if (!validColors.includes(pieceColor)) {
    throw new Error(`Invalid piece color: ${pieceColor}`);
  }

  switch (pieceType) {
    case 'king':
      return getKingSVG(pieceColor);
    case 'queen':
      return getQueenSVG(pieceColor);
    case 'rook':
      return getRookSVG(pieceColor);
    case 'bishop':
      return getBishopSVG(pieceColor);
    case 'knight':
      return getKnightSVG(pieceColor);
    case 'pawn':
      return getPawnSVG(pieceColor);
    default: {
      const exhaustiveCheck: never = pieceType;
      throw new Error(`Unhandled piece type: ${exhaustiveCheck}`);
    }
  }
}