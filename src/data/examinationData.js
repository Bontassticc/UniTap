
function getDemoDate(daysFromToday) {
  const date = new Date()

  date.setDate(date.getDate() + daysFromToday)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export const examinationData = [
  {
    id: 'exam-001',
    module: 'Digital Arts Theory',
    moduleCode: 'DA4002',
    type: 'Final Examination',
    date: getDemoDate(2),
    startTime: '09:00',
    endTime: '12:00',
    venue: 'Science Stadium',
    buildingId: 'science-stadium',
    campus: 'West Campus',
    room: 'Examination Hall A',
    seat: 'B24',
    eligibility: 'eligible',
    eligibilityReason: 'All simulated examination requirements have been met.',
    color: '#2563eb'
  },
  {
    id: 'exam-002',
    module: 'Interactive Media',
    moduleCode: 'IM4001',
    type: 'Practical Examination',
    date: getDemoDate(4),
    startTime: '10:00',
    endTime: '13:00',
    venue: 'Wits School of Arts',
    buildingId: 'wits-school-of-arts',
    campus: 'East Campus',
    room: 'Digital Arts Computer Lab',
    seat: 'C12',
    eligibility: 'eligible',
    eligibilityReason: 'All simulated examination requirements have been met.',
    color: '#7c3aed'
  },
  {
    id: 'exam-003',
    module: 'Digital Technologies',
    moduleCode: 'DT4001',
    type: 'Final Examination',
    date: getDemoDate(7),
    startTime: '14:00',
    endTime: '17:00',
    venue: 'TW Kambule Mathematical Sciences Building',
    buildingId: 'mathematical-sciences',
    campus: 'West Campus',
    room: 'Examination Hall B',
    seat: 'A18',
    eligibility: 'pending',
    eligibilityReason: 'Simulated academic clearance is awaiting confirmation.',
    color: '#0891b2'
  },
  {
    id: 'exam-004',
    module: 'Research Methodology',
    moduleCode: 'RES4001',
    type: 'Written Examination',
    date: getDemoDate(9),
    startTime: '09:00',
    endTime: '11:00',
    venue: 'Great Hall',
    buildingId: 'great-hall',
    campus: 'East Campus',
    room: 'Main Examination Hall',
    seat: 'D08',
    eligibility: 'not-eligible',
    eligibilityReason: 'A fictional academic requirement has not been met.',
    color: '#ea580c'
  }
]

export const eligibilityLabels = {
  eligible: 'Eligible to write',
  pending: 'Clearance pending',
  'not-eligible': 'Not eligible'
}

export function formatExamDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    'en-ZA',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }
  )
}

export function getExamPassReference(examId, studentNumber) {
  return `UT-${examId.toUpperCase()}-${studentNumber}`
}
