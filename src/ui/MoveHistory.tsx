// bloom-deps: react@^18

import React from 'react';

export interface MoveHistoryProps {
  moveHistory: string[];
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({ moveHistory }) => {
  const isEmpty = moveHistory.length === 0;

  return (
    <div
      data-testid="move-history"
      style={{
        padding: '8px',
        border: '1px solid #d1d5db',
        borderRadius: '4px',
        background: 'white',
        width: '220px',
      }}
    >
      <h3 style={{ margin: 0 }}>Move History</h3>
      <div
        data-empty={isEmpty ? 'true' : 'false'}
        style={{
          overflowY: 'auto',
          maxHeight: '300px',
        }}
      >
        {isEmpty ? (
          'No moves yet'
        ) : (
          moveHistory.map((move, index) => (
            <div
              key={index}
              data-move-index={index}
              style={{
                padding: '2px 4px',
                fontSize: '14px',
                fontFamily: 'monospace',
                background: index % 2 === 1 ? '#f3f4f6' : undefined,
              }}
            >
              <span data-part="number">{`${index + 1}.`}</span>
              <span data-part="move-text">{move}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MoveHistory;