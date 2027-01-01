// bloom-deps: react@^18

import React, { useState } from 'react';
import type { Shift, Action } from '../types';
import { WEEKDAY_ORDER } from '../types';
import type { Weekday, Role } from '../types';
import { generateId } from '../utils/generateId';

const ROLES: Role[] = ['cook', 'waiter', 'bartender'];

interface AddFormState {
  weekday: Weekday;
  startTime: string;
  endTime: string;
  roleNeeded: Role;
  peopleNeeded: number;
}

interface EditFormState {
  weekday: Weekday;
  startTime: string;
  endTime: string;
  roleNeeded: Role;
  peopleNeeded: number;
}

export function ShiftManager(props: { shifts: Shift[]; dispatch: (action: Action) => void }): JSX.Element {
  const { shifts, dispatch } = props;

  const [addForm, setAddForm] = useState<AddFormState>({
    weekday: WEEKDAY_ORDER[0],
    startTime: '09:00',
    endTime: '17:00',
    roleNeeded: 'cook',
    peopleNeeded: 1,
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditFormState>({
    weekday: WEEKDAY_ORDER[0],
    startTime: '09:00',
    endTime: '17:00',
    roleNeeded: 'cook',
    peopleNeeded: 1,
  });

  function handleAddChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setAddForm(prev => ({
      ...prev,
      [name]: name === 'peopleNeeded' ? Number(value) : value,
    }));
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    const shift: Shift = {
      id: generateId(),
      weekday: addForm.weekday,
      startTime: addForm.startTime,
      endTime: addForm.endTime,
      roleNeeded: addForm.roleNeeded,
      peopleNeeded: addForm.peopleNeeded,
    };
    dispatch({ type: 'ADD_SHIFT', shift });
    setAddForm({
      weekday: WEEKDAY_ORDER[0],
      startTime: '09:00',
      endTime: '17:00',
      roleNeeded: 'cook',
      peopleNeeded: 1,
    });
  }

  function handleEditClick(shift: Shift) {
    setEditingId(shift.id);
    setEditForm({
      weekday: shift.weekday,
      startTime: shift.startTime,
      endTime: shift.endTime,
      roleNeeded: shift.roleNeeded,
      peopleNeeded: shift.peopleNeeded,
    });
  }

  function handleEditChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: name === 'peopleNeeded' ? Number(value) : value,
    }));
  }

  function handleEditSave(shift: Shift) {
    const updatedShift: Shift = {
      id: shift.id,
      weekday: editForm.weekday,
      startTime: editForm.startTime,
      endTime: editForm.endTime,
      roleNeeded: editForm.roleNeeded,
      peopleNeeded: editForm.peopleNeeded,
    };
    dispatch({ type: 'EDIT_SHIFT', shift: updatedShift });
    setEditingId(null);
  }

  function handleEditCancel() {
    setEditingId(null);
  }

  function handleRemove(shiftId: string) {
    dispatch({ type: 'REMOVE_SHIFT', shiftId });
  }

  return (
    <div>
      <h2>Manage Shifts</h2>

      <form onSubmit={handleAddSubmit}>
        <h3>Add Shift</h3>

        <label>
          Weekday:
          <select name="weekday" value={addForm.weekday} onChange={handleAddChange}>
            {WEEKDAY_ORDER.map(day => (
              <option key={day} value={day}>{day}</option>
            ))}
          </select>
        </label>

        <label>
          Start Time:
          <input
            type="time"
            name="startTime"
            value={addForm.startTime}
            onChange={handleAddChange}
          />
        </label>

        <label>
          End Time:
          <input
            type="time"
            name="endTime"
            value={addForm.endTime}
            onChange={handleAddChange}
          />
        </label>

        <label>
          Role Needed:
          <select name="roleNeeded" value={addForm.roleNeeded} onChange={handleAddChange}>
            {ROLES.map(role => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </label>

        <label>
          People Needed:
          <input
            type="number"
            name="peopleNeeded"
            value={addForm.peopleNeeded}
            min={1}
            onChange={handleAddChange}
          />
        </label>

        <button type="submit">Add Shift</button>
      </form>

      <h3>Shifts</h3>
      <ul>
        {shifts.map(shift => (
          <li key={shift.id}>
            {editingId === shift.id ? (
              <div>
                <label>
                  Weekday:
                  <select name="weekday" value={editForm.weekday} onChange={handleEditChange}>
                    {WEEKDAY_ORDER.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Start Time:
                  <input
                    type="time"
                    name="startTime"
                    value={editForm.startTime}
                    onChange={handleEditChange}
                  />
                </label>

                <label>
                  End Time:
                  <input
                    type="time"
                    name="endTime"
                    value={editForm.endTime}
                    onChange={handleEditChange}
                  />
                </label>

                <label>
                  Role Needed:
                  <select name="roleNeeded" value={editForm.roleNeeded} onChange={handleEditChange}>
                    {ROLES.map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </label>

                <label>
                  People Needed:
                  <input
                    type="number"
                    name="peopleNeeded"
                    value={editForm.peopleNeeded}
                    min={1}
                    onChange={handleEditChange}
                  />
                </label>

                <button type="button" onClick={() => handleEditSave(shift)}>Save</button>
                <button type="button" onClick={handleEditCancel}>Cancel</button>
              </div>
            ) : (
              <div>
                <span>{shift.weekday}</span>{' '}
                <span>{shift.startTime}</span>{' - '}
                <span>{shift.endTime}</span>{' '}
                <span>{shift.roleNeeded}</span>{' '}
                <span>{shift.peopleNeeded}</span>
                <button type="button" onClick={() => handleEditClick(shift)}>Edit</button>
                <button type="button" onClick={() => handleRemove(shift.id)}>Remove</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}