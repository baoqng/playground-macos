// bloom-deps: react@^18

import React from 'react';
import { AppState, Action } from './types';
import { useUndoRedo } from './state/useUndoRedo';
import { rosterReducer } from './state/rosterReducer';
import { EmployeeManager } from './components/EmployeeManager';
import { ShiftManager } from './components/ShiftManager';
import { AssignmentPanel } from './components/AssignmentPanel';
import { RosterGrid } from './components/RosterGrid';
import { CoverageList } from './components/CoverageList';

const initialState: AppState = {
  employees: [],
  shifts: [],
  assignments: [],
};

export default function App(): JSX.Element {
  const { state, dispatch, undo, redo, canUndo, canRedo } = useUndoRedo(rosterReducer, initialState);

  return (
    <div>
      <h1>Weekly Staff Roster</h1>
      <button onClick={undo} disabled={!canUndo}>Undo</button>
      <button onClick={redo} disabled={!canRedo}>Redo</button>
      <button onClick={() => dispatch({ type: 'CLEAR_WEEK' })}>Clear Week</button>
      <EmployeeManager employees={state.employees} dispatch={dispatch} />
      <ShiftManager shifts={state.shifts} dispatch={dispatch} />
      <AssignmentPanel state={state} dispatch={dispatch} />
      <RosterGrid state={state} />
      <CoverageList state={state} />
    </div>
  );
}