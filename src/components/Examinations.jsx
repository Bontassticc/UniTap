
import { useState } from 'react'

import {
  examinationData,
  eligibilityLabels,
  formatExamDate,
  getExamPassReference
} from '../data/examinationData'

import '../Examinations.css'

export default function Examinations({
  studentName = 'Demo Student',
  studentNumber = '12345678',
  credentialActive = true,
  checkIns = [],
  onNavigateToBuilding,
  onOpenInvigilator,
  onBack
}) {

  const [selectedExamId, setSelectedExamId] =
    useState(examinationData[0]?.id || '')

  const [showPass, setShowPass] =
    useState(false)

  const selectedExam = examinationData.find(
    exam => exam.id === selectedExamId
  )

  const eligibleCount = examinationData.filter(
    exam => exam.eligibility === 'eligible'
  ).length

  const pendingCount = examinationData.filter(
    exam => exam.eligibility === 'pending'
  ).length

  const completedCount = examinationData.filter(
    exam =>
      checkIns.some(
        entry =>
          entry.examId === exam.id &&
          entry.studentNumber === studentNumber
      )
  ).length

  const getCheckIn = examId =>
    checkIns.find(
      entry =>
        entry.examId === examId &&
        entry.studentNumber === studentNumber
    )

  const selectedCheckIn =
    selectedExam
      ? getCheckIn(selectedExam.id)
      : null

  const canPresentPass =
    selectedExam?.eligibility === 'eligible' &&
    credentialActive &&
    !selectedCheckIn

  const selectExam = examId => {

    setSelectedExamId(examId)
    setShowPass(false)

  }

  const navigateToVenue = exam => {

    onNavigateToBuilding?.(
      exam.buildingId
    )

  }

  const openInvigilator = () => {

    if (selectedExam) {
      onOpenInvigilator?.(selectedExam.id)
    }

  }

  return (

    <div className="examinations-page">

      <button
        className="exam-back-button"
        onClick={onBack}
      >
        ← Back to Home
      </button>

      <header className="exam-page-header">

        <span className="exam-eyebrow">
          UNITAP · ACADEMIC SERVICES
        </span>

        <h1>My Examinations</h1>

        <p>
          Manage your examination schedule,
          eligibility and digital examination pass.
        </p>

      </header>

      <div className="exam-demo-notice">

        <span className="exam-notice-icon">ⓘ</span>

        <div>

          <strong>Demonstration mode</strong>

          <p>
            Examination dates, venues, seat allocations
            and eligibility decisions are fictional.
            This is not an official examination pass.
          </p>

        </div>

      </div>

      {/* OVERVIEW */}

      <section className="exam-overview">

        <div className="exam-stat">

          <strong>{examinationData.length}</strong>

          <span>Scheduled</span>

        </div>

        <div className="exam-stat">

          <strong>{eligibleCount}</strong>

          <span>Eligible</span>

        </div>

        <div className="exam-stat">

          <strong>{pendingCount}</strong>

          <span>Pending</span>

        </div>

        <div className="exam-stat">

          <strong>{completedCount}</strong>

          <span>Checked in</span>

        </div>

      </section>

      {/* EXAMINATION SCHEDULE */}

      <section className="exam-section">

        <div className="exam-section-heading">

          <h2>Examination Schedule</h2>

          <span>Demo schedule</span>

        </div>

        <div className="exam-list">

          {examinationData.map(exam => {

            const checkedIn = getCheckIn(exam.id)

            return (

              <button
                key={exam.id}
                className={
                  selectedExamId === exam.id
                    ? 'exam-list-card selected'
                    : 'exam-list-card'
                }
                aria-pressed={
                  selectedExamId === exam.id
                }
                onClick={() => selectExam(exam.id)}
              >

                <span
                  className="exam-module-indicator"
                  style={{
                    background: exam.color
                  }}
                ></span>

                <div className="exam-list-content">

                  <span className="exam-module-code">
                    {exam.moduleCode}
                  </span>

                  <h3>{exam.module}</h3>

                  <p>{formatExamDate(exam.date)}</p>

                  <p>
                    {exam.startTime} – {exam.endTime}
                  </p>

                  <span
                    className={
                      `exam-status-badge ${
                        checkedIn
                          ? 'checked-in'
                          : exam.eligibility
                      }`
                    }
                  >

                    {checkedIn
                      ? 'Checked in'
                      : eligibilityLabels[exam.eligibility]}

                  </span>

                </div>

                <span className="exam-list-arrow">
                  →
                </span>

              </button>

            )

          })}

        </div>

      </section>

      {/* SELECTED EXAMINATION */}

      {selectedExam && (

        <>

          <section className="exam-featured-card">

            <span className="exam-featured-label">
              SELECTED EXAMINATION
            </span>

            <h2>{selectedExam.module}</h2>

            <p className="exam-featured-subtitle">

              {selectedExam.moduleCode}
              {' · '}
              {selectedExam.type}

            </p>

            <div className="exam-featured-divider"></div>

            <div className="exam-detail-row">

              <span className="exam-detail-icon">📅</span>

              <div>

                <small>Date</small>

                <strong>
                  {formatExamDate(selectedExam.date)}
                </strong>

              </div>

            </div>

            <div className="exam-detail-row">

              <span className="exam-detail-icon">◷</span>

              <div>

                <small>Time</small>

                <strong>

                  {selectedExam.startTime}
                  {' – '}
                  {selectedExam.endTime}

                </strong>

              </div>

            </div>

            <div className="exam-detail-row">

              <span className="exam-detail-icon">📍</span>

              <div>

                <small>Venue</small>

                <strong>{selectedExam.venue}</strong>

                <p>

                  {selectedExam.campus}
                  {' · '}
                  {selectedExam.room}

                </p>

              </div>

            </div>

            <div className="exam-detail-row">

              <span className="exam-detail-icon">▣</span>

              <div>

                <small>Allocated seat</small>

                <strong>{selectedExam.seat}</strong>

              </div>

            </div>

            <button
              className="exam-directions-button"
              disabled={!onNavigateToBuilding}
              onClick={() =>
                navigateToVenue(selectedExam)
              }
            >
              Get Walking Directions ↗
            </button>

          </section>

          {/* ELIGIBILITY */}

          <section className="exam-information-card">

            <h2>Examination Eligibility</h2>

            <div
              className={
                `exam-eligibility-panel ${
                  selectedExam.eligibility
                }`
              }
            >

              <span className="exam-eligibility-icon">

                {selectedExam.eligibility === 'eligible'
                  ? '✓'
                  : selectedExam.eligibility === 'pending'
                    ? '◷'
                    : '✕'}

              </span>

              <div>

                <strong>
                  {
                    eligibilityLabels[
                      selectedExam.eligibility
                    ]
                  }
                </strong>

                <p>
                  {selectedExam.eligibilityReason}
                </p>

              </div>

            </div>

            <div className="exam-info-row">

              <span>Digital credential</span>

              <strong>

                {credentialActive
                  ? 'Active'
                  : 'Suspended'}

              </strong>

            </div>

            <div className="exam-info-row">

              <span>Attendance</span>

              <strong>

                {selectedCheckIn
                  ? 'Checked in'
                  : 'Not checked in'}

              </strong>

            </div>

            {selectedCheckIn && (

              <div className="exam-checkin-confirmation">

                <strong>✓ Attendance recorded</strong>

                <p>

                  {new Date(
                    selectedCheckIn.checkedInAt
                  ).toLocaleString('en-ZA')}

                </p>

              </div>

            )}

          </section>

          {/* EXAMINATION PASS */}

          <section className="exam-information-card">

            <h2>Digital Examination Pass</h2>

            <p className="exam-section-description">

              Present your demonstration credential
              to the simulated invigilator.

            </p>

            {canPresentPass ? (

              <>

                <button
                  className="exam-primary-button"
                  onClick={() =>
                    setShowPass(previous => !previous)
                  }
                >

                  {showPass
                    ? 'Hide Examination Pass'
                    : 'Present Examination Pass'}

                </button>

                {showPass && (

                  <div className="exam-digital-pass">

                    <div className="exam-pass-header">

                      <strong>UNiTAP</strong>

                      <span>DEMO EXAM PASS</span>

                    </div>

                    <div className="exam-pass-avatar">

                      {studentName.charAt(0).toUpperCase()}

                    </div>

                    <h3>{studentName}</h3>

                    <p>{studentNumber}</p>

                    <div className="exam-pass-details">

                      <div>

                        <span>Examination</span>

                        <strong>
                          {selectedExam.moduleCode}
                        </strong>

                      </div>

                      <div>

                        <span>Seat</span>

                        <strong>
                          {selectedExam.seat}
                        </strong>

                      </div>

                      <div>

                        <span>Credential</span>

                        <strong>Active</strong>

                      </div>

                      <div>

                        <span>Eligibility</span>

                        <strong>Eligible</strong>

                      </div>

                    </div>

                    <div className="exam-pass-reference">

                      <span>DEMONSTRATION REFERENCE</span>

                      <strong>

                        {getExamPassReference(
                          selectedExam.id,
                          studentNumber
                        )}

                      </strong>

                    </div>

                    <p className="exam-pass-disclaimer">

                      Not an official credential.
                      Not valid for examination entry.

                    </p>

                  </div>

                )}

              </>

            ) : (

              <div className="exam-pass-unavailable">

                <strong>

                  {selectedCheckIn
                    ? 'Examination already checked in'
                    : 'Examination pass unavailable'}

                </strong>

                <p>

                  {selectedCheckIn
                    ? 'Your simulated attendance has already been recorded.'
                    : !credentialActive
                      ? 'Your digital credential is suspended.'
                      : 'An eligible examination status is required.'}

                </p>

              </div>

            )}

          </section>

          {/* EXAMINATION GUIDANCE */}

          <section className="exam-information-card">

            <h2>Before Your Examination</h2>

            <div className="exam-guidance-row">

              <span>01</span>

              <p>
                Confirm your examination venue,
                date and time.
              </p>

            </div>

            <div className="exam-guidance-row">

              <span>02</span>

              <p>
                Check your official university
                examination requirements.
              </p>

            </div>

            <div className="exam-guidance-row">

              <span>03</span>

              <p>
                Arrive with the identification
                required by your institution.
              </p>

            </div>

          </section>

          {/* INVIGILATOR DEMONSTRATION */}

          <section className="exam-operator-card">

            <span className="exam-operator-label">
              DEMONSTRATION TOOLS
            </span>

            <h2>Invigilator Verification</h2>

            <p>

              Switch to the simulated invigilator
              interface to demonstrate identity,
              eligibility and attendance verification.

            </p>

            <button
              className="exam-primary-button"
              disabled={!onOpenInvigilator}
              onClick={openInvigilator}
            >
              Open Invigilator Dashboard →
            </button>

          </section>

        </>

      )}

      <footer className="exam-footer">

        UniTap Prototype · No connection to official
        university examination systems.

      </footer>

    </div>

  )

}
