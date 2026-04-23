// Student data model
export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  joinDate: string;
  beltLevel: string;
  isActive: boolean;
}

// Belt/Grading system
export interface BeltLevel {
  id: string;
  name: string;
  order: number;
  color: string;
}

export const BELT_LEVELS: BeltLevel[] = [
  { id: 'white', name: 'White Belt', order: 1, color: '#FFFFFF' },
  { id: 'yellow', name: 'Yellow Belt', order: 2, color: '#FFD700' },
  { id: 'orange', name: 'Orange Belt', order: 3, color: '#FFA500' },
  { id: 'green', name: 'Green Belt', order: 4, color: '#008000' },
  { id: 'blue', name: 'Blue Belt', order: 5, color: '#0000FF' },
  { id: 'brown', name: 'Brown Belt', order: 6, color: '#8B4513' },
  { id: 'black1', name: '1st Dan Black Belt', order: 7, color: '#000000' },
  { id: 'black2', name: '2nd Dan Black Belt', order: 8, color: '#000000' },
  { id: 'black3', name: '3rd Dan Black Belt', order: 9, color: '#000000' },
];

// Attendance record
export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  present: boolean;
  notes: string;
}

// Fee/Payment record
export interface FeeRecord {
  id: string;
  studentId: string;
  amount: number;
  dueDate: string;
  paidDate: string | null;
  status: 'paid' | 'pending' | 'overdue';
  description: string;
}

// Grading record
export interface GradingRecord {
  id: string;
  studentId: string;
  previousBelt: string;
  newBelt: string;
  gradingDate: string;
  result: 'passed' | 'failed' | 'pending';
  notes: string;
}