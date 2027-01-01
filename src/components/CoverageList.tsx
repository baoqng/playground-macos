// bloom-deps: react@^18

import React from 'react';
import type { AppState } from '../types';
import { computeCoverage } from '../utils/computeCoverage';

export function CoverageList(props: { state: AppState }): JSX.Element {
  const { state } = props;

  if (state.shifts.length === 0) {
    return <p>No shifts defined yet.</p>;
  }

  const coverageEntries = computeCoverage(state.shifts, state.assignments);

  return (
    <ul>
      {coverageEntries.map((entry) => {
        const { shift, assigned, needed, underStaffed } = entry;
        const cssClass = underStaffed ? 'under-staffed' : 'fully-staffed';

        return (
          <li key={shift.id} className={cssClass}>
            <span>{shift.weekday}</span>{' '}
            <span>{shift.startTime}-{shift.endTime}</span>{' '}
            <span>{shift.roleNeeded}</span>{' '}
            <span>{assigned}/{needed}</span>
            {underStaffed && <span> ⚠ Under-staffed</span>}
          </li>
        );
      })}
    </ul>
  );
}