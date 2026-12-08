/* ============================= DATA ============================= */
export const D = {
  students:[
    {id:'S-1042',name:'Aarav Thapa',cls:'Seven',sec:'Lumbini',roll:1,attendance:96,contact:'98450xxxxx',guardian:'Sunil Thapa'},
    {id:'S-1043',name:'Bijeeta Karki',cls:'Seven',sec:'Lumbini',roll:2,attendance:91,contact:'98410xxxxx',guardian:'Ram Karki'},
    {id:'S-1044',name:'Chiran Gurung',cls:'Seven',sec:'Bagmati',roll:3,attendance:88,contact:'98670xxxxx',guardian:'Deepak Gurung'},
    {id:'S-1045',name:'Diya Shrestha',cls:'Eight',sec:'Gandaki',roll:4,attendance:99,contact:'98080xxxxx',guardian:'Kiran Shrestha'},
    {id:'S-1046',name:'Elisha Rai',cls:'Eight',sec:'Lumbini',roll:5,attendance:74,contact:'98120xxxxx',guardian:'Manoj Rai'},
    {id:'S-1047',name:'Falguni Basnet',cls:'Eight',sec:'Gandaki',roll:6,attendance:83,contact:'98010xxxxx',guardian:'Hari Basnet'},
    {id:'S-1048',name:'Gaurav Adhikari',cls:'Seven',sec:'Bagmati',roll:7,attendance:95,contact:'98450xxxxx',guardian:'Prakash Adhikari'},
    {id:'S-1049',name:'Hema Poudel',cls:'Nine',sec:'Lumbini',roll:8,attendance:90,contact:'98330xxxxx',guardian:'Bimal Poudel'},
  ],
  leaveReq:[
    {student:'Elisha Rai',cls:'Eight-Lumbini',from:'2083-04-10',to:'2083-04-11',reason:'Fever, resting at home',status:'Pending'},
    {student:'Chiran Gurung',cls:'Seven-Bagmati',from:'2083-04-08',to:'2083-04-08',reason:'Family function',status:'Approved'},
    {student:'Falguni Basnet',cls:'Eight-Gandaki',from:'2083-04-14',to:'2083-04-15',reason:'Travelling with family',status:'Pending'},
  ],
  remarks:[
    {student:'Aarav Thapa',cls:'Seven-Lumbini',type:'Merits',point:'Excellent quiz score',note:'Excellent participation in the science quiz.',date:'2083-04-06'},
    {student:'Gaurav Adhikari',cls:'Seven-Bagmati',type:'Demerits',point:'Missed homework',note:'Missed homework twice this week.',date:'2083-04-09'},
    {student:'Diya Shrestha',cls:'Eight-Gandaki',type:'Others',point:'Needs improvement',note:'Encourage more class participation.',date:'2083-04-10'},
    {student:'Hema Poudel',cls:'Nine-Lumbini',type:'Merits',point:'Outstanding attendance',note:'Perfect attendance this month.',date:'2083-04-12'},
  ],
  homework:[
    {cls:'Eight-Gandaki',subject:'Mathematics',title:'Factorize – Algebra',assigned:'2083-04-08',due:'2083-04-12',submitted:0,total:32},
    {cls:'Eight-Lumbini',subject:'Mathematics',title:'Factorize – Algebra',assigned:'2083-04-08',due:'2083-04-12',submitted:9,total:30},
    {cls:'Seven-Lumbini',subject:'Science',title:'Diagram: The Water Cycle',assigned:'2083-04-07',due:'2083-04-10',submitted:24,total:28},
    {cls:'Seven-Bagmati',subject:'English',title:'Essay — My Favourite Season',assigned:'2083-04-05',due:'2083-04-09',submitted:26,total:27},
  ],
  assignments:[
    {cls:'Seven',subject:'Science',title:'Model of a Volcano',due:'2083-04-20',weight:'10%'},
    {cls:'Eight',subject:'Social Studies',title:'Map of Federal Nepal',due:'2083-04-22',weight:'8%'},
  ],
  onlineClasses:[
    {cls:'Nine-Lumbini',subject:'Compulsory Maths',time:'Today · 3:00 PM',link:'meet.school/algebra9',status:'Upcoming'},
    {cls:'Eight-Gandaki',subject:'Science',time:'Today · 4:00 PM',link:'meet.school/sci8',status:'Upcoming'},
    {cls:'Seven-Lumbini',subject:'English',time:'Yesterday · 2:00 PM',link:'meet.school/eng7',status:'Completed'},
  ],
  lessonPlans:[
    {cls:'Seven',subject:'Science',topic:'States of Matter',week:'Week 14',status:'Completed'},
    {cls:'Eight',subject:'Mathematics',topic:'Linear Equations',week:'Week 14',status:'In progress'},
    {cls:'Nine',subject:'Compulsory Maths',topic:'Set Theory',week:'Week 15',status:'Planned'},
  ],
  syllabus:[
    {subject:'Mathematics',cls:'Eight',done:64},
    {subject:'Science',cls:'Seven',done:78},
    {subject:'English',cls:'Nine',done:45},
    {subject:'Social Studies',cls:'Eight',done:52},
  ],
  lms:[
    {title:'Chapter 6 — Algebraic Expressions.pdf',cls:'Eight',type:'PDF',size:'2.4 MB'},
    {title:'Photosynthesis — animated notes.mp4',cls:'Seven',type:'Video',size:'48 MB'},
    {title:'Grammar worksheet — Tenses.docx',cls:'Nine',type:'DOC',size:'340 KB'},
  ],
  examSchedule:[
    {exam:'First Terminal',subject:'Mathematics',cls:'Eight',date:'2083-05-02',time:'10:00 – 12:00'},
    {exam:'First Terminal',subject:'Science',cls:'Eight',date:'2083-05-04',time:'10:00 – 12:00'},
    {exam:'First Terminal',subject:'English',cls:'Seven',date:'2083-05-05',time:'10:00 – 12:00'},
  ],
  marks:[
    {student:'Aarav Thapa',roll:1,theory:72,practical:18,total:90},
    {student:'Bijeeta Karki',roll:2,theory:65,practical:16,total:81},
    {student:'Chiran Gurung',roll:3,theory:58,practical:15,total:73},
    {student:'Gaurav Adhikari',roll:7,theory:80,practical:19,total:99},
  ],
  achievements:[
    {student:'Diya Shrestha',cls:'Eight-Gandaki',title:'1st place — District Science Fair',date:'2083-03-12'},
    {student:'Hema Poudel',cls:'Nine-Lumbini',title:'Best Speaker — Inter-school Debate',date:'2083-02-28'},
  ],
  heightWeight:[
    {student:'Aarav Thapa',height:'148 cm',weight:'39 kg',bmi:'17.8'},
    {student:'Diya Shrestha',height:'151 cm',weight:'41 kg',bmi:'18.0'},
  ],
  resultSummary:[
    {cls:'Seven-Lumbini',avg:78.2,pass:96,top:'Aarav Thapa'},
    {cls:'Eight-Gandaki',avg:74.6,pass:91,top:'Diya Shrestha'},
    {cls:'Nine-Lumbini',avg:70.1,pass:88,top:'Hema Poudel'},
  ],
  attendanceLog:[
    {date:'2083-04-12',in:'09:58 AM',out:'04:05 PM',status:'On time'},
    {date:'2083-04-11',in:'10:04 AM',out:'04:02 PM',status:'Late'},
    {date:'2083-04-10',in:'09:50 AM',out:'04:00 PM',status:'On time'},
  ],
  leaveBalance:[
    {type:'Casual Leave',total:12,used:4},
    {type:'Sick Leave',total:10,used:2},
    {type:'Festival Leave',total:5,used:1},
  ],
  payslips:[
    {month:'Ashadh 2083',net:'NPR 48,200',status:'Paid'},
    {month:'Jestha 2083',net:'NPR 48,200',status:'Paid'},
    {month:'Baishakh 2083',net:'NPR 47,900',status:'Paid'},
  ],
  employees:[
    {name:'Sujata Neupane',role:'Principal',dept:'Administration',phone:'98410xxxxx'},
    {name:'Bikash Oli',role:'Vice Principal',dept:'Administration',phone:'98510xxxxx'},
    {name:'Parwesh Karn',role:'Class Teacher',dept:'Mathematics',phone:'98450xxxxx'},
    {name:'Anita Malla',role:'Teacher',dept:'Science',phone:'98670xxxxx'},
  ],
  library:[
    {book:'Physics for Grade 9',student:'Hema Poudel',issued:'2083-03-20',due:'2083-04-20',status:'Issued'},
    {book:'Nepali Sahitya Sangraha',student:'Chiran Gurung',issued:'2083-03-01',due:'2083-03-30',status:'Overdue'},
  ],
  transport:[
    {route:'Route 2 — Sinapa Line',driver:'Ram Bahadur',vehicle:'BA 2 KHA 4521',students:34},
    {route:'Route 5 — Kohalpur Line',driver:'Shyam Thapa',vehicle:'BA 5 KHA 1187',students:28},
  ],
notifications:[
    {title:'Sports Week registration open', audience:'Grade 7–9', date:'2083-04-15', type:'Event'},
    {title:'Parent-teacher meeting scheduled', audience:'All classes', date:'2083-04-09', type:'Notice'},
    {title:'Mid-week attendance reminder', audience:'Class Eight', date:'2083-04-07', type:'Attendance'},
    {title:'First terminal routine published', audience:'Grade 7–10', date:'2083-04-05', type:'Exam'},
  ],
  events:[
    {title:'Annual Sports Week',date:'2083-04-18 – 2083-04-22',type:'Upcoming'},
    {title:'Science Exhibition',date:'2083-04-30',type:'Upcoming'},
    {title:'Teachers’ Day Celebration',date:'2083-03-15',type:'Past'},
  ],
  holidays:[
    {name:'Constitution Day',date:'2083-04-03'},
    {name:'Local Election Holiday',date:'2083-04-18'},
  ],
  gallery:[
    {t:'Sports Week 2082',c:'#1B4F9C'},{t:'Science Fair',c:'#12967F'},{t:'Cultural Program',c:'#6C5CE7'},
    {t:'Graduation Day',c:'#C9822A'},{t:'Field Visit',c:'#E5484D'},{t:'Independence Rally',c:'#3E7BFA'}
  ],
  executives:[
    {name:'Ram Prasad Sharma',role:'Chairperson, School Board'},
    {name:'Sujata Neupane',role:'Principal'},
    {name:'Bikash Oli',role:'Vice Principal'},
  ],
  facilities:['Science & Computer Labs','Library & Reading Room','Indoor Sports Hall','School Transport','Health & Counselling Room','Smart Classrooms'],
  programs:['Playgroup – Kindergarten','Grade 1 – 5 (Primary)','Grade 6 – 8 (Lower Secondary)','Grade 9 – 10 (Secondary, SEE Board)'],
  feeHeads:[
    {cls:'Playgroup – Kindergarten',tuition:3500,transport:700,exam:300,misc:500},
    {cls:'Grade 1 – 5',tuition:4000,transport:800,exam:400,misc:600},
    {cls:'Grade 6 – 8',tuition:4500,transport:900,exam:500,misc:700},
    {cls:'Grade 9 – 10',tuition:5500,transport:1000,exam:800,misc:900},
  ],
  feeAccounts:[
    {id:'S-1042',due:0,paid:18500,last:'2083-04-02'},
    {id:'S-1043',due:4500,paid:14000,last:'2083-03-18'},
    {id:'S-1044',due:9000,paid:9500,last:'2083-02-25'},
    {id:'S-1045',due:0,paid:19500,last:'2083-04-05'},
    {id:'S-1046',due:4500,paid:15000,last:'2083-03-30'},
    {id:'S-1047',due:13500,paid:6000,last:'2083-02-14'},
    {id:'S-1048',due:0,paid:18500,last:'2083-04-01'},
    {id:'S-1049',due:2000,paid:17500,last:'2083-03-22'},
  ],
  feePayments:[
    {receipt:'RCP-2083-0412',student:'Aarav Thapa',cls:'Seven-Lumbini',amount:18500,method:'eSewa',date:'2083-04-02',status:'Paid'},
    {receipt:'RCP-2083-0405',student:'Diya Shrestha',cls:'Eight-Gandaki',amount:19500,method:'Bank Transfer',date:'2083-04-05',status:'Paid'},
    {receipt:'RCP-2083-0398',student:'Gaurav Adhikari',cls:'Seven-Bagmati',amount:18500,method:'Cash',date:'2083-04-01',status:'Paid'},
    {receipt:'RCP-2083-0361',student:'Bijeeta Karki',cls:'Seven-Lumbini',amount:14000,method:'eSewa',date:'2083-03-18',status:'Paid'},
    {receipt:'RCP-2083-0355',student:'Elisha Rai',cls:'Eight-Lumbini',amount:15000,method:'Cheque',date:'2083-03-30',status:'Paid'},
    {receipt:'RCP-2083-0330',student:'Hema Poudel',cls:'Nine-Lumbini',amount:17500,method:'Cash',date:'2083-03-22',status:'Paid'},
  ],
  chats:[
    {id:'c1',student:'Aarav Thapa',guardian:'Sunil Thapa',cls:'Seven-Lumbini',relation:'Father',
      messages:[
        {from:'guardian',text:'Namaste Sir, how is Aarav doing in Maths this month?',time:'2083-04-11 08:42'},
        {from:'teacher',text:'Aarav is doing well — his algebra scores are much better than last month.',time:'2083-04-11 09:05'},
        {from:'guardian',text:'Thank you! He has been revising at home too.',time:'2083-04-11 09:12'},
      ]},
    {id:'c2',student:'Diya Shrestha',guardian:'Kiran Shrestha',cls:'Eight-Gandaki',relation:'Father',
      messages:[
        {from:'guardian',text:'Sir, will the science exhibition be open for parents?',time:'2083-04-10 14:20'},
        {from:'teacher',text:'Yes! Parents are invited on the afternoon slot, 2 PM onwards.',time:'2083-04-10 14:33'},
      ]},
    {id:'c3',student:'Hema Poudel',guardian:'Bimal Poudel',cls:'Nine-Lumbini',relation:'Father',
      messages:[
        {from:'guardian',text:'Hema missed yesterday\'s online class — can she get the recording?',time:'2083-04-09 10:02'},
        {from:'teacher',text:'Of course, I will share the link in the class group shortly.',time:'2083-04-09 10:11'},
      ]},
  ],
  broadcasts:[
    {audience:'Seven - Lumbini',subject:'Science',title:'Parents\' Day rehearsal schedule',message:'Rehearsal for Parents\' Day is shifted to Thursday 3 PM in the hall.',link:'',date:'2083-04-11 09:20'},
  ],
};

export let favorites = new Set(['dashboard','student-list','att-classwise','acad-timetable','exam-schedule']);

/* ============================= NAV CONFIG ============================= */
export const NAV = [
  {id:'main', label:'Overview', color:'#3E7BFA', items:[
    {id:'dashboard', label:'Dashboard'},
  ]},
  {id:'student', label:'Student', color:'#3E7BFA', items:[
    {id:'student-list', label:'Student List'},
    {id:'student-leave', label:'Student Leave Requests'},
    {id:'student-remarks', label:'Student Remarks'},
    {id:'student-quick', label:'Student Quick Access', children:[
      {id:'student-quick-notice', label:'Send Notice'},
      {id:'student-quick-remark', label:'Add Remark'},
      {id:'student-quick-homework', label:'Assign Homework'},
      {id:'student-quick-timetable', label:'View Timetable'},
      {id:'student-quick-mark-entry', label:'Mark Entry'},
    ]},
  ]},
  {id:'messages', label:'Messages', color:'#3E7BFA', items:[
    {id:'msg-inbox', label:'Conversations'},
    {id:'msg-compose', label:'Class Broadcast'},
  ]},
  {id:'attendance', label:'Attendance', color:'#12967F', items:[
    {id:'att-classwise', label:'Classwise Attendance'},
    {id:'att-subjectwise', label:'Subjectwise Attendance'},
    {id:'att-bio', label:'Student Bio Attendance'},
    {id:'att-qr', label:'QR Attendance'},
    {id:'att-absentees-class', label:'Classwise Absentees List'},
    {id:'att-absentees-subject', label:'Subject Wise Absentees List'},
    {id:'att-pending', label:'Classwise Pending Attendance'},
    {id:'att-summary-class', label:'Classwise Att. Summary'},
    {id:'att-summary-subject', label:'Subjectwise Att. Summary'},
    {id:'att-summary-student', label:'Studentwise Att. Summary'},
  ]},
  {id:'academics', label:'Academics', color:'#6C5CE7', items:[
    {id:'acad-timetable', label:'Time Table'},
    {id:'acad-homework', label:'Homework'},
    {id:'acad-homework-calendar', label:'Homework Calendar'},
    {id:'acad-homework-summary', label:'Homework Summary'},
    {id:'acad-assignment', label:'Assignment'},
    {id:'acad-assignment-summary', label:'Assignments Summary'},
    {id:'acad-online-class', label:'Online Class'},
    {id:'acad-add-lesson', label:'Add Lesson/Topic'},
    {id:'acad-lesson-plan', label:'Lesson Plan'},
    {id:'acad-update-lesson', label:'Update Lesson Plan'},
    {id:'acad-syllabus', label:'Syllabus Status'},
    {id:'acad-lms', label:'Learning Materials (LMS)'},
  ]},
  {id:'my-teaching', label:'My Teaching', color:'#12967F', items:[
    {id:'my-timetable', label:'My Timetable'},
    {id:'my-diary', label:'Class Diary'},
  ]},
  {id:'exams', label:'Exams & Results', color:'#C9822A', items:[
    {id:'exam-schedule', label:'Exam Schedule'},
    {id:'exam-subject-mark', label:'Subjectwise Mark Entry'},
    {id:'exam-cas-typewise', label:'ExamTypewise CAS Mark Entry'},
    {id:'exam-cas', label:'CAS Mark Entry'},
    {id:'exam-reexam', label:'Reexam Mark Entry'},
    {id:'exam-bulk-att', label:'Exam Bulk Attendance'},
    {id:'exam-teacher-remarks', label:'Class Teacher Remarks'},
    {id:'exam-height-weight', label:'Height & Weight'},
    {id:'exam-achievements', label:'Student Achievements'},
    {id:'exam-results-dispatch', label:'Results Dispatch'},
    {id:'exam-evaluation', label:'Exam Evaluation'},
    {id:'exam-result-summary', label:'Result Summary'},
    {id:'exam-group-summary', label:'Exam Group Summary'},
    {id:'exam-cas-type-summary', label:'CAS Type Summary'},
    {id:'exam-online', label:'Online Exam'},
    {id:'exam-mark-submit', label:'Mark Submit Status'},
  ]},
  {id:'fees', label:'Fees & Finance', color:'#B8447A', items:[
    {id:'fee-collect', label:'Fee Collection'},
    {id:'fee-dues', label:'Outstanding Dues'},
    {id:'fee-structure', label:'Fee Structure'},
    {id:'fee-history', label:'Payment History'},
  ]},
  {id:'payroll', label:'Attendance & Payroll', color:'#E5484D', items:[
    {id:'pay-log', label:'Attendance Log'},
    {id:'pay-leave-request', label:'Leave Request'},
    {id:'pay-leave-balance', label:'Leave Balance'},
    {id:'pay-payslip', label:'Payslip'},
  ]},
  {id:'more', label:'More', color:'#3E7BFA', items:[
    {id:'more-remarks', label:'My Remarks'},
    {id:'more-directory', label:'Employee Directory'},
    {id:'more-library', label:'Library Book Status'},
    {id:'more-transport', label:'Transport / Rides'},
    {id:'more-notifications', label:'Sent Notification Log'},
  ]},
  {id:'events', label:'Events & Media', color:'#12967F', items:[
    {id:'ev-academic-cal', label:'Academic Calendar'},
    {id:'ev-event-cal', label:'Event Calendar'},
    {id:'ev-holidays', label:'Holidays'},
    {id:'ev-upcoming', label:'Upcoming Events'},
    {id:'ev-past', label:'Past Events'},
    {id:'ev-gallery', label:'Gallery'},
    {id:'ev-videos', label:'Videos'},
  ]},
  {id:'who', label:'Who We Are', color:'#6C5CE7', items:[
    {id:'who-about', label:'About Us'},
    {id:'who-executives', label:'Executives'},
    {id:'who-notice', label:'Notice Board'},
  ]},
  {id:'service', label:'Service & Facilities', color:'#C9822A', items:[
    {id:'svc-programs', label:'Academic Programs'},
    {id:'svc-facilities', label:'Available Facilities'},
    {id:'svc-admission', label:'Admission Procedure'},
  ]},
  {id:'setup', label:'Setup', color:'#6B7A93', items:[
    {id:'setup-settings', label:'Settings'},
    {id:'setup-date', label:'Date Format'},
    {id:'setup-password', label:'Change Password'},
    {id:'setup-switch-acc', label:'Switch Accounts'},
    {id:'setup-switch-year', label:'Switch Academic Year'},
  ]},
];

export const LABELS = {};
export const GROUP_OF = {};
export function registerNavItem(item, groupLabel){
  LABELS[item.id] = item.label;
  GROUP_OF[item.id] = groupLabel;
  if(item.children){
    item.children.forEach(child=> registerNavItem(child, groupLabel));
  }
}
NAV.forEach(g=> g.items.forEach(i=> registerNavItem(i, g.label)));