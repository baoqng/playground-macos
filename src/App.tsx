import React, { useState } from 'react';
import { AppState, Assignment } from './types';
import { generateId } from './utils/generateId';
import { useUndoRedo } from './hooks/useUndoRedo';
import { EmployeeForm } from './components/EmployeeForm';
import { EmployeeList } from './components/EmployeeList';
import { ShiftForm } from './components/ShiftForm';
import { ShiftList } from './components/ShiftList';
import { WeeklyGrid } from './components/WeeklyGrid';
import { CoverageView } from './components/CoverageView';
import { AssignmentPanel } from './components/AssignmentPanel';
import type { Employee, Shift } from './types';

const initialState: AppState = {
  employees: [],
  shifts: [],
  assignments: [],
};

export default function App(): JSX.Element {
  const { state, setState, undo, redo, canUndo, canRedo } = useUndoRedo(initialState);
  const [selectedShiftId, setSelectedShiftId] = useState<string | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);

  const addEmployee = (employee: Employee) => {
    setState({
      ...state,
      employees: [...state.employees, employee],
    });
  };

  const editEmployee = (employee: Employee) => {
    setState({
      ...state,
      employees: state.employees.map((e) => (e.id === employee.id ? employee : e)),
    });
  };

  const deleteEmployee = (employeeId: string) => {
    setState({
      ...state,
      employees: state.employees.filter((e) => e.id !== employeeId),
      assignments: state.assignments.filter((a) => a.employeeId !== employeeId),
    });
  };

  const addShift = (shift: Shift) => {
    setState({
      ...state,
      shifts: [...state.shifts, shift],
    });
  };

  const editShift = (shift: Shift) => {
    setState({
      ...state,
      shifts: state.shifts.map((s) => (s.id === shift.id ? shift : s)),
    });
  };

  const deleteShift = (shiftId: string) => {
    setState({
      ...state,
      shifts: state.shifts.filter((s) => s.id !== shiftId),
      assignments: state.assignments.filter((a) => a.shiftId !== shiftId),
    });
  };

  const assignEmployee = (employeeId: string, shiftId: string) => {
    const newAssignment: Assignment = {
      id: generateId(),
      employeeId,
      shiftId,
    };
    setState({
      ...state,
      assignments: [...state.assignments, newAssignment],
    });
  };

  const unassignEmployee = (assignmentId: string) => {
    setState({
      ...state,
      assignments: state.assignments.filter((a) => a.id !== assignmentId),
    });
  };

  const clearWeek = () => {
    setState({
      ...state,
      employees: state.employees,
      shifts: state.shifts,
      assignments: [],
    });
  };

  const handleEmployeeSave = (employee: Employee) => {
    if (editingEmployee) {
      editEmployee(employee);
      setEditingEmployee(null);
    } else {
      addEmployee(employee);
    }
  };

  const handleStartEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
  };

  const handleShiftSave = (shift: Shift) => {
    if (editingShift) {
      editShift(shift);
      setEditingShift(null);
    } else {
      addShift(shift);
    }
  };

  const handleStartEditShift = (shift: Shift) => {
    setEditingShift(shift);
  };

  return (
    <div className="app">
      <div className="toolbar">
        <button onClick={undo} disabled={!canUndo}>
          Undo
        </button>
        <button onClick={redo} disabled={!canRedo}>
          Redo
        </button>
        <button onClick={clearWeek}>Clear Week</button>
      </div>
      <EmployeeForm key={editingEmployee ? editingEmployee.id : '__new_employee__'} onSave={handleEmployeeSave} initial={editingEmployee} />
      <EmployeeList
        employees={state.employees}
        onEdit={handleStartEditEmployee}
        onDelete={deleteEmployee}
      />
      <ShiftForm key={editingShift ? editingShift.id : '__new_shift__'} onSave={handleShiftSave} initial={editingShift} />
      <ShiftList
        shifts={state.shifts}
        onEdit={handleStartEditShift}
        onDelete={deleteShift}
      />
      <WeeklyGrid state={state} onSelectShift={setSelectedShiftId} />
      <CoverageView state={state} onSelectShift={setSelectedShiftId} />
      <AssignmentPanel
        selectedShiftId={selectedShiftId}
        state={state}
        onAssign={assignEmployee}
        onUnassign={unassignEmployee}
      />
    </div>
  );
}