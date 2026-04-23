import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Student, AttendanceRecord, FeeRecord, GradingRecord, BELT_LEVELS } from '../types';

// Sample initial data
const initialStudents: Student[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john@example.com',
    phone: '555-0101',
    dateOfBirth: '2010-05-15',
    joinDate: '2024-01-15',
    beltLevel: 'yellow',
    isActive: true,
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    phone: '555-0102',
    dateOfBirth: '2012-08-20',
    joinDate: '2024-02-01',
    beltLevel: 'white',
    isActive: true,
  },
  {
    id: '3',
    name: 'Mike Wilson',
    email: 'mike@example.com',
    phone: '555-0103',
    dateOfBirth: '2008-03-10',
    joinDate: '2023-06-01',
    beltLevel: 'green',
    isActive: true,
  },
];

const initialAttendance: AttendanceRecord[] = [
  { id: '1', studentId: '1', date: '2024-03-15', present: true, notes: '' },
  { id: '2', studentId: '1', date: '2024-03-18', present: true, notes: '' },
  { id: '3', studentId: '2', date: '2024-03-15', present: false, notes: 'Sick' },
  { id: '4', studentId: '3', date: '2024-03-15', present: true, notes: '' },
];

const initialFees: FeeRecord[] = [
  { id: '1', studentId: '1', amount: 50, dueDate: '2024-04-01', paidDate: '2024-03-28', status: 'paid', description: 'Monthly Fee - April 2024' },
  { id: '2', studentId: '2', amount: 50, dueDate: '2024-04-01', paidDate: null, status: 'pending', description: 'Monthly Fee - April 2024' },
  { id: '3', studentId: '3', amount: 50, dueDate: '2024-04-01', paidDate: '2024-03-25', status: 'paid', description: 'Monthly Fee - April 2024' },
];

const initialGrading: GradingRecord[] = [
  { id: '1', studentId: '1', previousBelt: 'white', newBelt: 'yellow', gradingDate: '2024-02-15', result: 'passed', notes: '' },
  { id: '2', studentId: '3', previousBelt: 'blue', newBelt: 'green', gradingDate: '2024-02-15', result: 'passed', notes: '' },
];

interface AppContextType {
  // Students
  students: Student[];
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (id: string, student: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  
  // Attendance
  attendance: AttendanceRecord[];
  addAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  getAttendanceForStudent: (studentId: string) => AttendanceRecord[];
  
  // Fees
  fees: FeeRecord[];
  addFee: (fee: Omit<FeeRecord, 'id'>) => void;
  updateFee: (id: string, fee: Partial<FeeRecord>) => void;
  getFeesForStudent: (studentId: string) => FeeRecord[];
  
  // Grading
  grading: GradingRecord[];
  addGrading: (record: Omit<GradingRecord, 'id'>) => void;
  getGradingForStudent: (studentId: string) => GradingRecord[];
  
  // Stats
  getActiveStudentsCount: () => number;
  getTodayAttendanceCount: () => number;
  getPendingFeesTotal: () => number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);
  const [fees, setFees] = useState<FeeRecord[]>(initialFees);
  const [grading, setGrading] = useState<GradingRecord[]>(initialGrading);

  // Students
  const addStudent = (student: Omit<Student, 'id'>) => {
    const newStudent = { ...student, id: Date.now().toString() };
    setStudents([...students, newStudent]);
  };

  const updateStudent = (id: string, updated: Partial<Student>) => {
    setStudents(students.map(s => s.id === id ? { ...s, ...updated } : s));
  };

  const deleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  // Attendance
  const addAttendance = (record: Omit<AttendanceRecord, 'id'>) => {
    const newRecord = { ...record, id: Date.now().toString() };
    setAttendance([...attendance, newRecord]);
  };

  const getAttendanceForStudent = (studentId: string) => {
    return attendance.filter(a => a.studentId === studentId);
  };

  // Fees
  const addFee = (fee: Omit<FeeRecord, 'id'>) => {
    const newFee = { ...fee, id: Date.now().toString() };
    setFees([...fees, newFee]);
  };

  const updateFee = (id: string, updated: Partial<FeeRecord>) => {
    setFees(fees.map(f => f.id === id ? { ...f, ...updated } : f));
  };

  const getFeesForStudent = (studentId: string) => {
    return fees.filter(f => f.studentId === studentId);
  };

  // Grading
  const addGrading = (record: Omit<GradingRecord, 'id'>) => {
    const newRecord = { ...record, id: Date.now().toString() };
    setGrading([...grading, newRecord]);
  };

  const getGradingForStudent = (studentId: string) => {
    return grading.filter(g => g.studentId === studentId);
  };

  // Stats
  const getActiveStudentsCount = () => {
    return students.filter(s => s.isActive).length;
  };

  const getTodayAttendanceCount = () => {
    const today = new Date().toISOString().split('T')[0];
    return attendance.filter(a => a.date === today && a.present).length;
  };

  const getPendingFeesTotal = () => {
    return fees.filter(f => f.status === 'pending' || f.status === 'overdue')
      .reduce((sum, f) => sum + f.amount, 0);
  };

  return (
    <AppContext.Provider value={{
      students,
      addStudent,
      updateStudent,
      deleteStudent,
      attendance,
      addAttendance,
      getAttendanceForStudent,
      fees,
      addFee,
      updateFee,
      getFeesForStudent,
      grading,
      addGrading,
      getGradingForStudent,
      getActiveStudentsCount,
      getTodayAttendanceCount,
      getPendingFeesTotal,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}