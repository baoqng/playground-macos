// bloom-deps: react@^18

import React from 'react';
import { AppState } from '../types';
import { getCoverageList } from '../utils/getCoverageList';

export function CoverageView(props: {
  state: AppState;
  onSelectShift: (shiftId: string) => void;
}): JSX.Element {
  const coverageList = getCoverageList(props.state);

  if (coverageList.length === 0) {
    return (
      <div className="coverage-view">
        No shifts defined.
      </div>
    );
  }

  return (
    <div className="coverage-view">
      {coverageList.map(({ shift, assigned, required, understaffed }) => (
        <div
          key={shift.id}
          data-testid={'coverage-' + shift.id}
          className={understaffed ? 'understaffed' : ''}
          onClick={() => props.onSelectShift(shift.id)}
          style={{ cursor: 'pointer' }}
        >
          <span>{shift.weekday}</span>
          {' '}
          <span>{shift.startTime}–{shift.endTime}</span>
          {' '}
          <span>{shift.role}</span>
          {' '}
          <span>{assigned}/{required}</span>
        </div>
      ))}
    </div>
  );
}