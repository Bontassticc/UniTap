
import { useState } from 'react'

import {
  examinationData,
  eligibilityLabels,
  formatExamDate,
  getExamPassReference
} from '../data/examinationData'

import '../InvigilatorDashboard.css'

export default function InvigilatorDashboard({
  studentName = 'Demo Student',
  studentNumber = '12345678',
  credentialActive = true,
  initialExamId = '',
  checkIns = [],
  onCheckIn,
  onBack
}) {

  const [selectedExamId, setSelectedExamId] =
    useState(
      examinationData.some(
        exam => exam.id === initialExamId
      )
        ? initialExamId
        : examinationData[0]?.id || ''
    )

  const [enteredStudentNumber, setEnteredStudentNumber] =
    useState('')

  const [verifiedStudentNumber, setVerifiedStudentNumber] =
    useState(null)

  const [error, setError] =
    useState('')

  const selectedExam = examinationData.find(
    exam => exam.id === selectedExamId
  )

  const examinationCheckIns = checkIns.filter(
    entry => entry.examId === selectedExamId
  )

  const existingCheckIn = checkIns.find(
    entry =>
      entry.examId === selectedExamId &&
      entry.studentNumber === studentNumber
  )

  const identityVerified =
    verifiedStudentNumber === studentNumber

  const eligible =
    selectedExam?.eligibility === 'eligible'

  const canCheckIn =
    identityVerified &&
    credentialActive &&
    eligible &&
    !existingCheckIn &&
    Boolean(selectedExam)

  const clearVerification = () => {

    setVerifiedStudentNumber(null)
    setError('')

  }

  const changeExamination = examId => {

    setSelectedExamId(examId)
    clearVerification()

  }

  const verifyStudent = event => {

    event.preventDefault()

    clearVerification()

    const value = enteredStudentNumber.trim()

    if (!value) {

      setError(
        'Please enter a student number.'
      )

      return

    }

    if (value !== studentNumber) {

      setError(
        'Student not found in the demonstration records.'
      )

      return

    }

    setVerifiedStudentNumber(value)

  }

  const loadDemoStudent = () => {

    setEnteredStudentNumber(studentNumber)
    clearVerification()

  }

  const recordCheckIn = () => {

    if (!canCheckIn || !onCheckIn) {
      return
    }

    onCheckIn({
      id: `${selectedExam.id}-${studentNumber}`,
      examId: selectedExam.id,
      module: selectedExam.module,
      moduleCode: selectedExam.moduleCode,
      studentName,
      studentNumber,
      venue: selectedExam.venue,
      seat: selectedExam.seat,
      reference: getExamPassReference(
        selectedExam.id,
        studentNumber
      ),
      checkedInAt: new Date().toISOString()
    })

  }

  const resetVerification = () => {

    setEnteredStudentNumber('')
    clearVerification()

  }

  return (

    <div className="invigilator-dashboard">

      <header className="invigilator-header">

        <div>

          <button
            className="invigilator-back-button"
            onClick={onBack}
          >
            ← Back to UniTap
          </button>

          <span className="invigilator-eyebrow">
            UNITAP · EXAMINATION SERVICES
          </span>

          <h1>Invigilator Dashboard</h1>

          <p>

            Student verification and examination
            attendance management.

          </p>

        </div>

        <div className="invigilator-operator-badge">

          <div className="invigilator-operator-avatar">
            I
          </div>

          <div>

            <strong>Demo Invigilator</strong>

            <span>Simulated operator</span>

          </div>

        </div>

      </header>

      <div className="invigilator-demo-banner">

        <strong>Demonstration environment</strong>

        <p>

          This dashboard uses fictional examination
          records. Identity verification is simulated
          and is not connected to official university
          systems. Do not use it to authorise real
          examination entry.

        </p>

      </div>

      {/* DASHBOARD OVERVIEW */}

      <section className="invigilator-stats">

        <div className="invigilator-stat-card">

          <span>Examinations</span>

          <strong>{examinationData.length}</strong>

          <small>Demo schedule</small>

        </div>

        <div className="invigilator-stat-card">

          <span>Total check-ins</span>

          <strong>{checkIns.length}</strong>

          <small>Current session</small>

        </div>

        <div className="invigilator-stat-card">

          <span>Selected examination</span>

          <strong>
            {examinationCheckIns.length}
          </strong>

          <small>Recorded attendees</small>

        </div>

        <div className="invigilator-stat-card">

          <span>Verification mode</span>

          <strong className="invigilator-demo-stat">
            Demo
          </strong>

          <small>Local simulation</small>

        </div>

      </section>

      <div className="invigilator-main-grid">

        {/* EXAMINATION SELECTION */}

        <section className="invigilator-card">

          <span className="invigilator-card-label">
            STEP 01
          </span>

          <h2>Select Examination</h2>

          <p className="invigilator-description">

            Choose the examination session you
            would like to demonstrate.

          </p>

          <label
            className="invigilator-field-label"
            htmlFor="invigilator-exam"
          >
            EXAMINATION
          </label>

          <select
            id="invigilator-exam"
            className="invigilator-select"
            value={selectedExamId}
            onChange={event =>
              changeExamination(event.target.value)
            }
          >

            {examinationData.map(exam => (

              <option
                key={exam.id}
                value={exam.id}
              >

                {exam.moduleCode}
                {' — '}
                {exam.module}

              </option>

            ))}

          </select>

          {selectedExam && (

            <div className="invigilator-exam-summary">

              <span className="invigilator-summary-label">
                SELECTED SESSION
              </span>

              <h3>{selectedExam.module}</h3>

              <div className="invigilator-detail-row">

                <span>Module code</span>

                <strong>
                  {selectedExam.moduleCode}
                </strong>

              </div>

              <div className="invigilator-detail-row">

                <span>Date</span>

                <strong>
                  {formatExamDate(selectedExam.date)}
                </strong>

              </div>

              <div className="invigilator-detail-row">

                <span>Time</span>

                <strong>

                  {selectedExam.startTime}
                  {' – '}
                  {selectedExam.endTime}

                </strong>

              </div>

              <div className="invigilator-detail-row">

                <span>Venue</span>

                <strong>{selectedExam.venue}</strong>

              </div>

              <div className="invigilator-detail-row">

                <span>Room</span>

                <strong>{selectedExam.room}</strong>

              </div>

            </div>

          )}

        </section>

        {/* STUDENT VERIFICATION */}

        <section className="invigilator-card">

          <span className="invigilator-card-label">
            STEP 02
          </span>

          <h2>Verify Student</h2>

          <p className="invigilator-description">

            Enter the student number shown on the
            demonstration examination pass.

          </p>

          <form
            className="invigilator-form"
            onSubmit={verifyStudent}
          >

            <label
              className="invigilator-field-label"
              htmlFor="invigilator-student-number"
            >
              STUDENT NUMBER
            </label>

            <input
              id="invigilator-student-number"
              className="invigilator-input"
              type="text"
              placeholder="Enter student number"
              value={enteredStudentNumber}
              autoComplete="off"
              onChange={event => {

                setEnteredStudentNumber(
                  event.target.value
                )

                clearVerification()

              }}
            />

            <button
              type="submit"
              className="invigilator-primary-button"
            >
              Verify Student
            </button>

            <button
              type="button"
              className="invigilator-secondary-button"
              onClick={loadDemoStudent}
            >
              Load Demo Student
            </button>

          </form>

          {error && (

            <div
              className="invigilator-error"
              role="alert"
            >
              {error}
            </div>

          )}

          {!identityVerified && !error && (

            <div className="invigilator-empty-state">

              <span>▣</span>

              <strong>Awaiting verification</strong>

              <p>

                Student information will appear
                after a matching record is found.

              </p>

            </div>

          )}

          {identityVerified && (

            <div className="invigilator-student-card">

              <div className="invigilator-student-avatar">

                {studentName.charAt(0).toUpperCase()}

              </div>

              <div>

                <span>DEMO STUDENT RECORD</span>

                <h3>{studentName}</h3>

                <p>{studentNumber}</p>

              </div>

            </div>

          )}

        </section>

      </div>

      {/* VERIFICATION RESULTS */}

      {identityVerified && selectedExam && (

        <section className="invigilator-card invigilator-verification-card">

          <span className="invigilator-card-label">
            STEP 03
          </span>

          <h2>Verification Results</h2>

          <p className="invigilator-description">

            All demonstration requirements must
            be satisfied before attendance can
            be recorded.

          </p>

          <div className="invigilator-check-grid">

            <div className="invigilator-check-item">

              <span className="invigilator-check-icon passed">
                ✓
              </span>

              <div>

                <strong>Student record</strong>

                <p>Demo record matched</p>

              </div>

            </div>

            <div className="invigilator-check-item">

              <span
                className={
                  `invigilator-check-icon ${
                    credentialActive
                      ? 'passed'
                      : 'failed'
                  }`
                }
              >

                {credentialActive ? '✓' : '✕'}

              </span>

              <div>

                <strong>Digital credential</strong>

                <p>

                  {credentialActive
                    ? 'Active credential'
                    : 'Credential suspended'}

                </p>

              </div>

            </div>

            <div className="invigilator-check-item">

              <span
                className={
                  `invigilator-check-icon ${
                    eligible
                      ? 'passed'
                      : 'failed'
                  }`
                }
              >

                {eligible ? '✓' : '✕'}

              </span>

              <div>

                <strong>Examination eligibility</strong>

                <p>

                  {
                    eligibilityLabels[
                      selectedExam.eligibility
                    ]
                  }

                </p>

              </div>

            </div>

            <div className="invigilator-check-item">

              <span
                className={
                  `invigilator-check-icon ${
                    existingCheckIn
                      ? 'failed'
                      : 'passed'
                  }`
                }
              >

                {existingCheckIn ? '✕' : '✓'}

              </span>

              <div>

                <strong>Duplicate check-in</strong>

                <p>

                  {existingCheckIn
                    ? 'Attendance already recorded'
                    : 'No previous check-in'}

                </p>

              </div>

            </div>

          </div>

          <div className="invigilator-seat-panel">

            <div>

              <span>ALLOCATED SEAT</span>

              <strong>{selectedExam.seat}</strong>

            </div>

            <div>

              <span>EXAMINATION</span>

              <strong>{selectedExam.moduleCode}</strong>

            </div>

            <div>

              <span>VENUE</span>

              <strong>{selectedExam.venue}</strong>

            </div>

          </div>

          {existingCheckIn ? (

            <div className="invigilator-result already-recorded">

              <span>✓</span>

              <div>

                <strong>Attendance recorded</strong>

                <p>

                  Check-in recorded at{' '}

                  {new Date(
                    existingCheckIn.checkedInAt
                  ).toLocaleString('en-ZA')}

                  . Duplicate check-ins are prevented.

                </p>

              </div>

            </div>

          ) : canCheckIn ? (

            <div className="invigilator-result approved">

              <span>✓</span>

              <div>

                <strong>Ready for demo check-in</strong>

                <p>

                  All simulated verification
                  requirements have been met.

                </p>

              </div>

            </div>

          ) : (

            <div className="invigilator-result rejected">

              <span>✕</span>

              <div>

                <strong>Verification unsuccessful</strong>

                <p>

                  One or more demonstration
                  requirements have not been met.

                </p>

              </div>

            </div>

          )}

          <div className="invigilator-actions">

            <button
              className="invigilator-primary-button"
              disabled={!canCheckIn || !onCheckIn}
              onClick={recordCheckIn}
            >
              Record Examination Check-in
            </button>

            <button
              className="invigilator-secondary-button"
              onClick={resetVerification}
            >
              Verify Another Student
            </button>

          </div>

          <p className="invigilator-checkin-note">

            Demo check-ins may be recorded before
            the fictional examination date to allow
            the workflow to be demonstrated.

          </p>

        </section>

      )}

      {/* ATTENDANCE REGISTER */}

      <section className="invigilator-card">

        <div className="invigilator-register-heading">

          <div>

            <span className="invigilator-card-label">
              ATTENDANCE MANAGEMENT
            </span>

            <h2>Examination Register</h2>

          </div>

          <span className="invigilator-count-badge">

            {examinationCheckIns.length} checked in

          </span>

        </div>

        <p className="invigilator-description">

          Attendance records for the selected
          examination during this demonstration.

        </p>

        {examinationCheckIns.length === 0 ? (

          <div className="invigilator-empty-state">

            <span>☷</span>

            <strong>No attendance records</strong>

            <p>

              Verified check-ins will appear here.

            </p>

          </div>

        ) : (

          <div className="invigilator-table-wrapper">

            <table className="invigilator-table">

              <thead>

                <tr>

                  <th>Student</th>

                  <th>Student number</th>

                  <th>Seat</th>

                  <th>Check-in time</th>

                  <th>Status</th>

                </tr>

              </thead>

              <tbody>

                {examinationCheckIns.map(entry => (

                  <tr key={entry.id}>

                    <td>{entry.studentName}</td>

                    <td>{entry.studentNumber}</td>

                    <td>{entry.seat}</td>

                    <td>

                      {new Date(
                        entry.checkedInAt
                      ).toLocaleString('en-ZA')}

                    </td>

                    <td>

                      <span className="invigilator-attendance-badge">
                        Checked in
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      <footer className="invigilator-footer">

        UniTap Examination Services · Prototype

        <p>

          Records are held temporarily in shared
          application memory. No attendance records
          are submitted to a university.

        </p>

      </footer>

    </div>

  )

}
