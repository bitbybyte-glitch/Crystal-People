export const CURRENT_MONTH = '2026-12';
export const AVAILABLE_MONTHS = [
  { value: '2026-12', label: 'December 2026 (Current)' },
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-10', label: 'October 2026' },
  { value: '2026-09', label: 'September 2026' }
];

export const MANAGER_USER = {
  id: 'mgr-01',
  name: 'Sarah Jenkins',
  role: 'manager',
  title: 'Engineering & Ops Lead',
  department: 'Leadership',
  avatar: 'SJ'
};

export const EMPLOYEES_LIST = [
  { id: 'emp-01', name: 'Aarav Sharma', title: 'Senior Frontend Engineer', department: 'Engineering', avatar: 'AS', featured: true },
  { id: 'emp-02', name: 'Priya Nair', title: 'Product Designer', department: 'Design', avatar: 'PN', featured: true },
  { id: 'emp-03', name: 'Marcus Vance', title: 'Backend Systems Architect', department: 'Engineering', avatar: 'MV', featured: true },
  { id: 'emp-04', name: 'Elena Rostova', title: 'Operations Specialist', department: 'Operations', avatar: 'ER', featured: true },
  { id: 'emp-05', name: 'Devon Brooks', title: 'QA Automation Lead', department: 'Engineering', avatar: 'DB', featured: false },
  { id: 'emp-06', name: 'Mei-Ling Zhou', title: 'Data Analyst', department: 'Analytics', avatar: 'MZ', featured: false },
  { id: 'emp-07', name: 'Carlos Mendez', title: 'DevOps Engineer', department: 'Infrastructure', avatar: 'CM', featured: false },
  { id: 'emp-08', name: 'Fatima Al-Mansoor', title: 'Technical Writer', department: 'Product', avatar: 'FA', featured: false },
  { id: 'emp-09', name: 'Liam O’Connor', title: 'Full Stack Developer', department: 'Engineering', avatar: 'LO', featured: false },
  { id: 'emp-10', name: 'Ananya Patel', title: 'UX Researcher', department: 'Design', avatar: 'AP', featured: false },
  { id: 'emp-11', name: 'Tariq Hassan', title: 'Security Engineer', department: 'Infrastructure', avatar: 'TH', featured: false },
  { id: 'emp-12', name: 'Chloe Dubois', title: 'Customer Success Lead', department: 'Operations', avatar: 'CD', featured: false },
  { id: 'emp-13', name: 'Kenji Takahashi', title: 'Mobile Developer', department: 'Engineering', avatar: 'KT', featured: false },
  { id: 'emp-14', name: 'Hannah Abbott', title: 'People Operations Partner', department: 'HR & Ops', avatar: 'HA', featured: false },
  { id: 'emp-15', name: 'Rohan Kulkarni', title: 'Cloud Architect', department: 'Infrastructure', avatar: 'RK', featured: false },
  { id: 'emp-16', name: 'Sofia Rossi', title: 'Product Manager', department: 'Product', avatar: 'SR', featured: false },
  { id: 'emp-17', name: 'Noah Lindqvist', title: 'Frontend Developer', department: 'Engineering', avatar: 'NL', featured: false },
  { id: 'emp-18', name: 'Zara Mensah', title: 'Business Systems Analyst', department: 'Analytics', avatar: 'ZM', featured: false },
  { id: 'emp-19', name: 'Lucas Weber', title: 'Site Reliability Engineer', department: 'Infrastructure', avatar: 'LW', featured: false },
  { id: 'emp-20', name: 'Maya Lin', title: 'Visual Brand Designer', department: 'Design', avatar: 'ML', featured: false }
];

export const INITIAL_REVIEWS = [
  // Aarav Sharma (Strong upward trend, reviewed in Dec 2026)
  {
    id: 'rev-101',
    employee_id: 'emp-01',
    month: '2026-10',
    output_quality: 4,
    attendance: 4,
    teamwork: 4,
    comment: 'Solid delivery on the Q4 client portal sprint. Code reviews were thorough, though occasionally joined standups a few minutes late.',
    created_at: '2026-10-29T14:20:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-102',
    employee_id: 'emp-01',
    month: '2026-11',
    output_quality: 5,
    attendance: 4,
    teamwork: 5,
    comment: 'Led the component library migration ahead of schedule and mentored two junior engineers through complex state bugs.',
    created_at: '2026-11-28T16:10:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-103',
    employee_id: 'emp-01',
    month: '2026-12',
    output_quality: 5,
    attendance: 5,
    teamwork: 5,
    comment: 'Exceptional month. Zero regressions in the holiday release, 100% on-time attendance, and proactive cross-team collaboration with Design.',
    created_at: '2026-12-10T10:15:00Z',
    flagged_discrepancy: false
  },

  // Priya Nair (High performer, pending Dec 2026 review)
  {
    id: 'rev-201',
    employee_id: 'emp-02',
    month: '2026-10',
    output_quality: 5,
    attendance: 5,
    teamwork: 4,
    comment: 'Delivered crisp interactive prototypes for the mobile onboarding flow. Stakeholders loved the accessibility improvements.',
    created_at: '2026-10-30T11:00:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-202',
    employee_id: 'emp-02',
    month: '2026-11',
    output_quality: 5,
    attendance: 5,
    teamwork: 5,
    comment: 'Facilitated three design workshops that aligned Product and Engineering early, saving at least a week of rework.',
    created_at: '2026-11-29T15:45:00Z',
    flagged_discrepancy: false
  },

  // Marcus Vance (Needs coaching on attendance/teamwork, reviewed in Dec 2026)
  {
    id: 'rev-301',
    employee_id: 'emp-03',
    month: '2026-10',
    output_quality: 4,
    attendance: 3,
    teamwork: 3,
    comment: 'Database query optimizations reduced latency by 35%, but missed two sprint planning meetings without prior notice.',
    created_at: '2026-10-28T17:30:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-302',
    employee_id: 'emp-03',
    month: '2026-11',
    output_quality: 4,
    attendance: 2,
    teamwork: 3,
    comment: 'Strong architectural work on the billing microservice, however uncommunicated absences delayed API contract handoffs.',
    created_at: '2026-11-30T18:00:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-303',
    employee_id: 'emp-03',
    month: '2026-12',
    output_quality: 4,
    attendance: 3,
    teamwork: 3,
    comment: 'Attendance improved slightly in the second half of December. Technical output remains reliable, continue focusing on async status updates.',
    created_at: '2026-12-11T09:40:00Z',
    flagged_discrepancy: false
  },

  // Elena Rostova (Steady contributor, pending Dec 2026 review)
  {
    id: 'rev-401',
    employee_id: 'emp-04',
    month: '2026-10',
    output_quality: 3,
    attendance: 5,
    teamwork: 4,
    comment: 'Very dependable presence and great support for new hires. Vendor onboarding docs needed a second pass for accuracy.',
    created_at: '2026-10-31T13:15:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-402',
    employee_id: 'emp-04',
    month: '2026-11',
    output_quality: 4,
    attendance: 5,
    teamwork: 5,
    comment: 'Streamlined the monthly compliance checklist and stepped in to cover logistics during peak travel week.',
    created_at: '2026-11-27T12:20:00Z',
    flagged_discrepancy: false
  },

  // Additional reviews across the 20-person roster for rich HR queries
  {
    id: 'rev-501',
    employee_id: 'emp-05',
    month: '2026-12',
    output_quality: 4,
    attendance: 5,
    teamwork: 5,
    comment: 'Expanded end-to-end Playwright coverage to 88% and partnered closely with release leads.',
    created_at: '2026-12-09T14:00:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-601',
    employee_id: 'emp-06',
    month: '2026-12',
    output_quality: 5,
    attendance: 4,
    teamwork: 4,
    comment: 'Built the automated executive retention dashboard ahead of the board meeting with crystal-clear insights.',
    created_at: '2026-12-08T11:30:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-701',
    employee_id: 'emp-07',
    month: '2026-11',
    output_quality: 4,
    attendance: 4,
    teamwork: 4,
    comment: 'Zero downtime during Kubernetes cluster upgrade. Reliable on-call rotation support.',
    created_at: '2026-11-26T16:50:00Z',
    flagged_discrepancy: false
  },
  {
    id: 'rev-901',
    employee_id: 'emp-09',
    month: '2026-12',
    output_quality: 3,
    attendance: 4,
    teamwork: 3,
    comment: 'Completed assigned tickets, though PR turnaround times slowed down mid-month due to unclear scope.',
    created_at: '2026-12-11T15:10:00Z',
    flagged_discrepancy: false
  }
];
