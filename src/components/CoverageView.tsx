// bloom-deps: react@^18
import React from 'react';
import { Shift, Assignment } from '../types';
import { getCoverageList, CoverageEntry } from '../utils/getCoverageList';

export function CoverageView(props: { shifts: Shift[]; assignments: Assignment[] }): JSX.Element {
  const coverageList: CoverageEntry[] = getCoverageList(props.shifts, props.assignments);

  return (
    <div data-testid="coverage-list">
      {coverageList.map((entry: CoverageEntry) => {
        const { shift, assigned, needed, underStaffed } = entry;
        return (
          <div
            key={shift.id}
            data-testid={`coverage-item-${shift.id}`}
            className={underStaffed ? 'understaffed' : ''}
          >
            <span>{shift.weekday}</span>
            <span>{`${shift.startTime}:00`}</span>
            <span>{`${shift.endTime}:00`}</span>
            <span>{shift.roleNeeded}</span>
            <span>{`${assigned} / ${needed}`}</span>
            {underStaffed && <span>⚠ Understaffed</span>}
          </div>
        );
      })}
    </div>
  );
}