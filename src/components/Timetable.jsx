
import { useState, useEffect } from 'react'
import {
  timetableData,
  timetableDays
} from '../data/timetableData'
import '../Timetable.css'

const campusTimeZone = 'Africa/Johannesburg'

function getCampusTime(date) {

  const parts = new Intl.DateTimeFormat('en-ZA', {
    timeZone: campusTimeZone,
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date)

  const getPart = type =>
    parts.find(part => part.type === type)?.value

  return {
    day: getPart('weekday'),
    minutes:
      Number(getPart('hour')) * 60 +
      Number(getPart('minute'))
  }
}

function toMinutes(time) {

  const [hours, minutes] = time
    .split(':')
    .map(Number)

  return hours * 60 + minutes
}

function getDuration(startTime, endTime) {

  const duration =
    toMinutes(endTime) - toMinutes(startTime)

  const hours = Math.floor(duration / 60)
  const minutes = duration % 60

  if (hours && minutes) {
    return `${hours}h ${minutes}m`
  }

  if (hours) {
    return `${hours}h`
  }

  return `${minutes}m`
}

function getClassStatus(lesson, currentTime) {

  if (lesson.day !== currentTime.day) {
    return 'scheduled'
  }

  const start = toMinutes(lesson.startTime)
  const end = toMinutes(lesson.endTime)

  if (currentTime.minutes >= end) {
    return 'completed'
  }

  if (currentTime.minutes >= start) {
    return 'in-progress'
  }

  return 'upcoming'
}

const statusLabels = {
  scheduled: 'Scheduled',
  upcoming: 'Upcoming',
  'in-progress': 'In Progress',
  completed: 'Completed'
}

export default function Timetable({
  studentName = 'Student',
  onNavigateToBuilding,
  onBack
}) {

  const [now, setNow] = useState(new Date())

  const [selectedDay, setSelectedDay] = useState(() => {

    const today = getCampusTime(new Date()).day

    return timetableDays.includes(today)
      ? today
      : 'Monday'
  })

  const [expandedClass, setExpandedClass] =
    useState(null)

  useEffect(() => {

    const timer = setInterval(() => {
      setNow(new Date())
    }, 30000)

    return () => clearInterval(timer)

  }, [])

  const currentTime = getCampusTime(now)

  const today = currentTime.day

  const selectedClasses = timetableData
    .filter(lesson => lesson.day === selectedDay)
    .sort(
      (a, b) =>
        toMinutes(a.startTime) -
        toMinutes(b.startTime)
    )

  const completedClasses = selectedClasses.filter(
    lesson =>
      getClassStatus(lesson, currentTime) === 'completed'
  ).length

  const totalMinutes = selectedClasses.reduce(
    (total, lesson) =>
      total +
      toMinutes(lesson.endTime) -
      toMinutes(lesson.startTime),
    0
  )

  const totalHours = Number(
    (totalMinutes / 60).toFixed(1)
  )

  const currentClass = timetableData.find(
    lesson =>
      getClassStatus(lesson, currentTime) ===
      'in-progress'
  )

  const currentDayIndex =
    timetableDays.indexOf(today)

  const upcomingClasses = timetableData
    .filter(lesson => {

      const lessonDayIndex =
        timetableDays.indexOf(lesson.day)

      if (currentDayIndex === -1) {
        return false
      }

      return (
        lessonDayIndex > currentDayIndex ||
        (
          lessonDayIndex === currentDayIndex &&
          toMinutes(lesson.startTime) >
            currentTime.minutes
        )
      )
    })
    .sort((a, b) => {

      const dayDifference =
        timetableDays.indexOf(a.day) -
        timetableDays.indexOf(b.day)

      return dayDifference ||
        toMinutes(a.startTime) -
        toMinutes(b.startTime)
    })

  const firstClassNextWeek = [...timetableData]
    .sort((a, b) => {

      const dayDifference =
        timetableDays.indexOf(a.day) -
        timetableDays.indexOf(b.day)

      return dayDifference ||
        toMinutes(a.startTime) -
        toMinutes(b.startTime)
    })[0]

  const featuredClass =
    currentClass ||
    upcomingClasses[0] ||
    firstClassNextWeek

  const featuredNextWeek =
    !currentClass && upcomingClasses.length === 0

  const selectDay = day => {

    setSelectedDay(day)
    setExpandedClass(null)
  }

  const toggleClass = id => {

    setExpandedClass(previous =>
      previous === id ? null : id
    )
  }

  const navigateToVenue = lesson => {

    onNavigateToBuilding?.(lesson.venue)
  }

  return (

    <div className="timetable-page">

      {/* BACK BUTTON */}

      <button
        className="timetable-back-button"
        onClick={onBack}
      >
        ← Back to Home
      </button>

      {/* HEADER */}

      <div className="timetable-header">

        <span className="timetable-eyebrow">
          ACADEMIC SERVICES
        </span>

        <h1>My Timetable</h1>

        <p>
          Stay organised, find your lecture venues
          and navigate your academic day.
        </p>

      </div>

      {/* STUDENT INFORMATION */}

      <div className="timetable-student-banner">

        <div className="timetable-student-icon">
          ▣
        </div>

        <div>

          <small>PERSONALISED TIMETABLE</small>

          <strong>{studentName}</strong>

          <span>Academic schedule · Demo</span>

        </div>

      </div>

      {/* DEMO NOTICE */}

      <div className="timetable-demo-notice">

        <strong>DEMONSTRATION MODE</strong>

        <p>
          This timetable contains fictional modules,
          lecture times and venue allocations.
          It is not an official university timetable.
        </p>

      </div>

      {/* WEEKDAY SELECTOR */}

      <div className="timetable-section-heading">

        <h2>Weekly Schedule</h2>

        <span>Mon – Fri</span>

      </div>

      <div
        className="timetable-days"
        aria-label="Select timetable day"
      >

        {timetableDays.map(day => {

          const classCount = timetableData.filter(
            lesson => lesson.day === day
          ).length

          return (

            <button
              key={day}
              className={`timetable-day ${
                selectedDay === day ? 'selected' : ''
              }`}
              aria-pressed={selectedDay === day}
              aria-label={`${day}, ${classCount} classes`}
              onClick={() => selectDay(day)}
            >

              <span>{day.slice(0, 3)}</span>

              <strong>{classCount}</strong>

              <small>
                {day === today ? 'Today' : 'Classes'}
              </small>

            </button>

          )
        })}

      </div>

      {/* FEATURED CLASS */}

      {featuredClass && (

        <div className="timetable-next-card">

          <div className="timetable-next-top">

            <span className="timetable-next-label">

              {currentClass
                ? 'CURRENT CLASS'
                : 'UP NEXT'}

            </span>

            <span className="timetable-next-day">

              {featuredNextWeek
                ? `${featuredClass.day} · Next week`
                : featuredClass.day === today
                  ? 'Today'
                  : featuredClass.day}

            </span>

          </div>

          <div className="timetable-next-time">

            {featuredClass.startTime}
            {' – '}
            {featuredClass.endTime}

          </div>

          <h2>{featuredClass.module}</h2>

          <p>

            {featuredClass.moduleCode}
            {' · '}
            {featuredClass.type}

          </p>

          <div className="timetable-next-location">

            <span className="timetable-location-icon">
              ◎
            </span>

            <div>

              <small>LECTURE VENUE</small>

              <strong>{featuredClass.venue}</strong>

              <span>{featuredClass.campus}</span>

            </div>

          </div>

          <button
            className="timetable-next-button"
            disabled={!onNavigateToBuilding}
            onClick={() =>
              navigateToVenue(featuredClass)
            }
          >

            <span>↗</span>

            {onNavigateToBuilding
              ? 'Get Walking Directions'
              : 'Navigation Integration Pending'}

          </button>

        </div>

      )}

      {/* DAILY STATISTICS */}

      <div className="timetable-stats">

        <div className="timetable-stat-card">

          <span>CLASSES</span>

          <strong>{selectedClasses.length}</strong>

          <small>Scheduled</small>

        </div>

        <div className="timetable-stat-card">

          <span>HOURS</span>

          <strong>{totalHours}</strong>

          <small>Academic time</small>

        </div>

        <div className="timetable-stat-card">

          <span>COMPLETED</span>

          <strong>

            {selectedDay === today
              ? completedClasses
              : '—'}

          </strong>

          <small>

            {selectedDay === today
              ? 'Today'
              : 'Not today'}

          </small>

        </div>

      </div>

      {/* DAILY SCHEDULE */}

      <div className="timetable-section-heading">

        <h2>

          {selectedDay === today
            ? "Today's Classes"
            : `${selectedDay}'s Classes`}

        </h2>

        <span>

          {selectedClasses.length}
          {' '}
          {selectedClasses.length === 1
            ? 'class'
            : 'classes'}

        </span>

      </div>

      {selectedClasses.length === 0 ? (

        <div className="timetable-empty">

          <span>✓</span>

          <h3>No classes scheduled</h3>

          <p>
            There are no classes on your timetable
            for this day.
          </p>

        </div>

      ) : (

        <div className="timetable-class-list">

          {selectedClasses.map(lesson => {

            const status = getClassStatus(
              lesson,
              currentTime
            )

            const isExpanded =
              expandedClass === lesson.id

            return (

              <div
                key={lesson.id}
                className={`timetable-class-card ${
                  status === 'completed'
                    ? 'class-completed'
                    : ''
                }`}
              >

                <div className="timetable-class-main">

                  <div className="timetable-class-time">

                    <strong>{lesson.startTime}</strong>

                    <span>{lesson.endTime}</span>

                  </div>

                  <div
                    className="timetable-class-accent"
                    style={{
                      backgroundColor: lesson.color
                    }}
                  />

                  <div className="timetable-class-content">

                    <div className="timetable-class-top">

                      <span className="timetable-module-code">
                        {lesson.moduleCode}
                      </span>

                      <span
                        className={`timetable-status ${status}`}
                      >
                        {statusLabels[status]}
                      </span>

                    </div>

                    <h3>{lesson.module}</h3>

                    <p>

                      {lesson.type}
                      {' · '}
                      {getDuration(
                        lesson.startTime,
                        lesson.endTime
                      )}

                    </p>

                    <div className="timetable-class-venue">

                      <span>◎</span>

                      {lesson.venue}

                    </div>

                    <small className="timetable-class-campus">

                      {lesson.campus}

                    </small>

                    <div className="timetable-class-actions">

                      <button
                        className="timetable-directions-button"
                        disabled={!onNavigateToBuilding}
                        onClick={() =>
                          navigateToVenue(lesson)
                        }
                      >
                        Directions ↗
                      </button>

                      <button
                        className="timetable-details-button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          toggleClass(lesson.id)
                        }
                      >

                        {isExpanded
                          ? 'Less −'
                          : 'Details +'}

                      </button>

                    </div>

                  </div>

                </div>

                {isExpanded && (

                  <div className="timetable-expanded-details">

                    <div>

                      <span>Module code</span>

                      <strong>{lesson.moduleCode}</strong>

                    </div>

                    <div>

                      <span>Session type</span>

                      <strong>{lesson.type}</strong>

                    </div>

                    <div>

                      <span>Lecturer</span>

                      <strong>{lesson.lecturer}</strong>

                    </div>

                    <div>

                      <span>Venue</span>

                      <strong>{lesson.venue}</strong>

                    </div>

                    <div>

                      <span>Campus</span>

                      <strong>{lesson.campus}</strong>

                    </div>

                    <div>

                      <span>Duration</span>

                      <strong>

                        {getDuration(
                          lesson.startTime,
                          lesson.endTime
                        )}

                      </strong>

                    </div>

                  </div>

                )}

              </div>

            )
          })}

        </div>

      )}

      {/* NAVIGATION INFORMATION */}

      <div className="timetable-navigation-card">

        <div className="timetable-navigation-icon">
          ↗
        </div>

        <div>

          <h3>Find your next class</h3>

          <p>
            UniTap connects your academic schedule
            to campus navigation, helping you find
            unfamiliar lecture venues.
          </p>

        </div>

      </div>

      <p className="timetable-footer">

        UniTap Academic Services · Prototype

      </p>

    </div>

  )
}
