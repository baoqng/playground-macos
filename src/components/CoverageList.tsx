// bloom-deps: react@^18

import React from 'react';
import { CoverageItem } from '../coverage/getCoverageStatus';

function formatTime(minutes: number): string {
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}

export function CoverageList(props: { coverageItems: CoverageItem[] }): JSX.Element {
  return (
    <ul data-testid="coverage-list">
      {props.coverageItems.map((item, index) => {
        const { shift, assignedCount, requiredCount, understaffed } = item;
        const startFormatted = formatTime(shift.startTime);
        const endFormatted = formatTime(shift.endTime);
        const text = `${shift.weekday} ${startFormatted}–${endFormatted} (${shift.role}) - ${assignedCount}/${requiredCount}${understaffed ? ' - UNDERSTAFFED' : ''}`;
        return (
          <li key={index} className={understaffed ? 'understaffed' : undefined}>
            {text}
          </li>
        );
      })}
    </ul>
  );
}