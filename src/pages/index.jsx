/* ============================= PAGE MODULES ============================= */
import './Dashboard.jsx';
import './Student.jsx';
import './Attendance.jsx';
import './Academics.jsx';
import './Teaching.jsx';
import './Messages.jsx';
import './Exams.jsx';
import './Fees.jsx';
import './Payroll.jsx';
import './More.jsx';
import './Events.jsx';
import './Who.jsx';
import './Service.jsx';
import './Setup.jsx';

import { attachStudentListeners } from './Student.jsx';

export function attachPageListeners(id){
  if(id === 'student-list' || id === 'student-leave' || id === 'student-remarks'){
    attachStudentListeners(id);
  }
}