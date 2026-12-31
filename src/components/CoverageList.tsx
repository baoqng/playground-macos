// bloom-deps: react@^18

import React from 'react';
import { CoverageItem } from '../views/computeCoverage';

export function CoverageList(props: {
  coverageData: CoverageItem[];
  onShiftClick?: (shiftId: string) => void;
}): JSX.Element {
  const { coverageData, onShiftClick } = props;

  return (
    <ul data-testid="coverage-list">
      {coverageData.map((item) => {
        const className = item.isCovered ? 'covered' : 'uncovered';
        const text = `${item.weekday} ${item.startTime}:00-${item.endTime}:00 ${item.role} ${item.assignedCount}/${item.requiredCount}`;
        const handleClick = onShiftClick ? () => onShiftClick(item.shiftId) : undefined;

        return (
          <li
            key={item.shiftId}
            data-testid={`coverage-${item.shiftId}`}
            className={className}
            onClick={handleClick}
          >
            {text}
          </li>
        );
      })}
    </ul>
  );
}