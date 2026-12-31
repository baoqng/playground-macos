// bloom-deps: react@^18

import React from 'react';
import { useUndoRedo } from './hooks/useUndoRedo';
import { EmployeeForm } from './components/EmployeeForm';
import { ShiftForm } from './components/ShiftForm';
import { RosterGrid } from './components/RosterGrid';
import { CoverageList } from './components/CoverageList';
import { AssignmentPanel } from './components/AssignmentPanel';
import { computeGridData } from './views/computeGridData';
import { computeCoverage } from './views/computeCoverage';
import { generateId } from './utils/generateId';
import type { AppState, Employee, Shift, Assignment } from './types';

const initialState: AppState = {
  employees: [],
  shifts: [],
  assignments: [],
};

export default function App(): JSX.Element {
  const { state, setState, undo, redo, canUndo, canRedo } = useUndoRedo<AppState>(initialState);

  const handleAddEmployee = (employeeData: Omit<Employee, 'id'>) => {
    const newEmployee: Employee = {
      ...employeeData,
      id: generateId(),
    };
    setState({
      ...state,
      employees: [...state.employees, newEmployee],
    });
  };

  const handleAddShift = (shiftData: Omit<Shift, 'id'>) => {
    const newShift: Shift = {
      ...shiftData,
      id: generateId(),
    };
    setState({
      ...state,
      shifts: [...state.shifts, newShift],
    });
  };

  const handleAssign = (assignment: Assignment) => {
    setState({
      ...state,
      assignments: [...state.assignments, assignment],
    });
  };

  const handleRemoveAssignment = (assignment: Assignment) => {
    setState({
      ...state,
      assignments: state.assignments.filter(
        (a) => !(a.employeeId === assignment.employeeId && a.shiftId === assignment.shiftId)
      ),
    });
  };

  const handleClearWeek = () => {
    setState({ employees: [], shifts: [], assignments: [] });
  };

  const gridData = computeGridData(state.employees, state.shifts, state.assignments);
  const coverageData = computeCoverage(state.shifts, state.assignments);

  return (
    <div>
      <button data-testid="btn-undo" onClick={undo} disabled={!canUndo}>
        Undo
      </button>
      <button data-testid="btn-redo" onClick={redo} disabled={!canRedo}>
        Redo
      </button>
      <button data-testid="btn-clear" onClick={handleClearWeek}>
        Clear Week
      </button>
      <EmployeeForm onSubmit={handleAddEmployee} />
      <ShiftForm onSubmit={handleAddShift} />
      <AssignmentPanel
        employees={state.employees}
        shifts={state.shifts}
        assignments={state.assignments}
        onAssign={handleAssign}
        onRemoveAssignment={handleRemoveAssignment}
      />
      <RosterGrid gridData={gridData} />
      <CoverageList coverageData={coverageData} />
    </div>
  );
}