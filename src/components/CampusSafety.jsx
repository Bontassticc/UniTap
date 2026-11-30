
import { useState, useEffect, useRef } from 'react'
import '../CampusSafety.css'

const responseStages = [
  'pending',
  'acknowledged',
  'responding',
  'resolved'
]

const statusContent = {
  pending: {
    icon: '!',
    label: 'REQUEST CREATED',
    title: 'Awaiting acknowledgement',
    description:
      'Your simulated emergency request is available in the UniTap Security Control Centre.'
  },
  acknowledged: {
    icon: '✓',
    label: 'REQUEST ACKNOWLEDGED',
    title: 'Security has acknowledged your request',
    description:
      'The demonstration security operator has reviewed your emergency request.'
  },
  responding: {
    icon: '↗',
    label: 'RESPONSE IN PROGRESS',
    title: 'Simulated response underway',
    description:
      'The demonstration security operator has started a simulated response. No real assistance has been dispatched.'
  },
  resolved: {
    icon: '✓',
    label: 'REQUEST RESOLVED',
    title: 'Demonstration completed',
    description:
      'The simulated emergency response has been marked as resolved.'
  },
  cancelled: {
    icon: '×',
    label: 'REQUEST CANCELLED',
    title: 'Request cancelled',
    description:
      'Your simulated emergency request has been cancelled.'
  }
}

export default function CampusSafety({
  studentName = 'Demo Student',
  studentNumber = '',
  request = null,
  onCreateRequest,
  onCancelRequest,
  onResetRequest,
  onOpenSecurity,
  onBack
}) {

  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [locating, setLocating] = useState(false)
  const [localCancelled, setLocalCancelled] = useState(false)

  const holdTimer = useRef(null)
  const holdStarted = useRef(0)
  const requestVersion = useRef(0)
  const activating = useRef(false)

  const status = locating
    ? 'locating'
    : request?.status ||
      (localCancelled ? 'cancelled' : 'idle')

  const location = request?.location || null
  const reference = request?.reference || ''
  const currentContent = statusContent[status]

  const activeRequest = [
    'pending',
    'acknowledged',
    'responding'
  ].includes(status)

  const currentStage = responseStages.indexOf(status)

  useEffect(() => {
    return () => {
      clearInterval(holdTimer.current)
      requestVersion.current += 1
    }
  }, [])

  // STOP HOLDING

  const stopHolding = () => {
    clearInterval(holdTimer.current)
    holdTimer.current = null
    setHolding(false)
    setProgress(0)
  }

  // CREATE SHARED EMERGENCY REQUEST

  const activateSOS = () => {

    if (activating.current || request) return

    activating.current = true

    stopHolding()
    setLocalCancelled(false)
    setLocating(true)

    const currentRequest = ++requestVersion.current

    const createdAt = new Date().toISOString()

    const id = globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(36).slice(2)}`

    const reference =
      `DEMO-${id.replace(/-/g, '').slice(-8).toUpperCase()}`

    const finishRequest = (coordinates, message) => {

      if (currentRequest !== requestVersion.current) {
        return
      }

      onCreateRequest?.({
        id,
        reference,
        studentName,
        studentNumber,
        createdAt,
        updatedAt: new Date().toISOString(),
        location: coordinates,
        locationMessage: message,
        status: 'pending',
        history: [
          {
            status: 'pending',
            timestamp: new Date().toISOString()
          }
        ]
      })

      setLocating(false)
      activating.current = false
    }

    if (!navigator.geolocation) {

      finishRequest(
        null,
        'Location services are unavailable.'
      )

      return
    }

    try {

      navigator.geolocation.getCurrentPosition(

        position => {

          finishRequest(
            {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            },
            'Location captured for this demonstration.'
          )
        },

        error => {

          finishRequest(
            null,
            error.code === 1
              ? 'Location permission was denied.'
              : 'Unable to retrieve your location.'
          )
        },

        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }

      )

    } catch {

      finishRequest(
        null,
        'Location could not be requested.'
      )

    }
  }

  // THREE-SECOND HOLD

  const startHolding = () => {

    if (
      status !== 'idle' ||
      holdTimer.current ||
      activating.current
    ) {
      return
    }

    setHolding(true)
    holdStarted.current = Date.now()

    holdTimer.current = setInterval(() => {

      const elapsed = Date.now() - holdStarted.current

      const percentage = Math.min(
        (elapsed / 3000) * 100,
        100
      )

      setProgress(percentage)

      if (percentage >= 100) {
        activateSOS()
      }

    }, 30)
  }

  // CANCEL REQUEST

  const cancelRequest = () => {

    requestVersion.current += 1

    stopHolding()

    activating.current = false
    setLocating(false)

    if (request) {

      onCancelRequest?.(request.id)

    } else {

      setLocalCancelled(true)

    }
  }

  // RESET STUDENT DEMONSTRATION

  const resetRequest = () => {

    requestVersion.current += 1

    stopHolding()

    activating.current = false

    setLocating(false)
    setLocalCancelled(false)

    onResetRequest?.()
  }

  // NAVIGATION

  const handleBack = () => {

    requestVersion.current += 1

    stopHolding()

    activating.current = false

    onBack?.()
  }

  const openSecurityDashboard = () => {

    stopHolding()

    onOpenSecurity?.()
  }

  return (

    <div className="campus-safety-page">

      <button
        className="safety-back-button"
        onClick={handleBack}
      >
        ← Back to Home
      </button>

      {/* HEADER */}

      <div className="safety-header">

        <span className="safety-eyebrow">
          STUDENT WELLBEING
        </span>

        <h1>Campus Safety</h1>

        <p>
          Explore how UniTap could support students
          during campus emergencies.
        </p>

      </div>

      {/* DEMONSTRATION WARNING */}

      <div className="safety-demo-banner">

        <strong>DEMONSTRATION MODE</strong>

        <p>
          This is a simulated emergency response system.
          No real emergency alerts are sent.
          Do not rely on this feature in an emergency.
        </p>

      </div>

      {/* SOS BUTTON */}

      {status === 'idle' && (

        <div className="sos-card">

          <span className="sos-section-label">
            EMERGENCY ASSISTANCE
          </span>

          <div
            className="sos-progress-ring"
            style={{
              background: `conic-gradient(
                #dc2626 ${progress}%,
                #fee2e2 ${progress}%
              )`
            }}
          >

            <div className="sos-inner-ring">

              <button
                type="button"
                className={`sos-button ${
                  holding ? 'sos-holding' : ''
                }`}
                aria-label="Hold for three seconds to activate simulated SOS"
                onPointerDown={event => {

                  if (event.button !== 0) return

                  event.currentTarget.setPointerCapture(
                    event.pointerId
                  )

                  startHolding()
                }}
                onPointerUp={stopHolding}
                onPointerCancel={stopHolding}
                onLostPointerCapture={stopHolding}
                onKeyDown={event => {

                  if (
                    event.key === ' ' ||
                    event.key === 'Enter'
                  ) {

                    event.preventDefault()

                    if (!event.repeat) {
                      startHolding()
                    }
                  }
                }}
                onKeyUp={event => {

                  if (
                    event.key === ' ' ||
                    event.key === 'Enter'
                  ) {

                    event.preventDefault()
                    stopHolding()
                  }
                }}
                onBlur={stopHolding}
                onContextMenu={event =>
                  event.preventDefault()
                }
              >

                <span className="sos-symbol">!</span>

                <strong>SOS</strong>

                <small>
                  {holding
                    ? `${Math.ceil(
                        3 - (progress / 100) * 3
                      )} seconds`
                    : 'Hold for 3 seconds'}
                </small>

              </button>

            </div>

          </div>

          <h2>Request emergency assistance</h2>

          <p>
            Press and hold the SOS button for three
            seconds to create a simulated emergency
            request.
          </p>

          <div className="sos-hold-progress">

            <div
              style={{ width: `${progress}%` }}
            />

          </div>

          <small className="sos-hint">
            Release early to cancel activation.
          </small>

        </div>

      )}

      {/* LOCATION RETRIEVAL */}

      {status === 'locating' && (

        <div
          className="safety-status-card"
          role="status"
        >

          <div className="safety-spinner" />

          <h2>Preparing demo request</h2>

          <p>
            Requesting your current location.
            Please allow location access if prompted.
          </p>

          <button
            className="safety-secondary-button"
            onClick={cancelRequest}
          >
            Cancel Request
          </button>

        </div>

      )}

      {/* SHARED REQUEST STATUS */}

      {currentContent && (

        <div className="safety-status-card">

          <div role="status" aria-live="polite">

            <div
              className={`safety-status-icon ${status}`}
            >
              {currentContent.icon}
            </div>

            <span className="safety-status-label">
              {currentContent.label}
            </span>

            <h2>{currentContent.title}</h2>

            <p>{currentContent.description}</p>

            {reference && (

              <div className="safety-reference">

                <small>REQUEST REFERENCE</small>

                <strong>{reference}</strong>

              </div>

            )}

          </div>

          {activeRequest && (

            <>

              <button
                className="safety-primary-button"
                onClick={openSecurityDashboard}
              >
                Open Security Control Centre — Demo
              </button>

              <button
                className="safety-secondary-button"
                onClick={cancelRequest}
              >
                Cancel Demo Request
              </button>

            </>

          )}

          {(status === 'resolved' ||
            status === 'cancelled') && (

            <button
              className="safety-primary-button"
              onClick={resetRequest}
            >
              Return to Campus Safety
            </button>

          )}

        </div>

      )}

      {/* RESPONSE TRACKER */}

      {request && status !== 'cancelled' && (

        <div className="safety-information-card">

          <h2>Emergency Response Progress</h2>

          <div className="safety-response-tracker">

            {[
              {
                status: 'pending',
                title: 'Request created',
                description:
                  'Your simulated SOS request is available.'
              },
              {
                status: 'acknowledged',
                title: 'Security acknowledged',
                description:
                  'The demo operator has reviewed your request.'
              },
              {
                status: 'responding',
                title: 'Response underway',
                description:
                  'A simulated response has started.'
              },
              {
                status: 'resolved',
                title: 'Request resolved',
                description:
                  'The demonstration response is complete.'
              }
            ].map((stage, index) => {

              const completed = currentStage >= index
              const current = currentStage === index

              const historyEntry = request.history?.find(
                entry => entry.status === stage.status
              )

              return (

                <div
                  key={stage.status}
                  className={`safety-tracker-step ${
                    completed ? 'completed' : ''
                  } ${current ? 'current' : ''}`}
                  aria-current={current ? 'step' : undefined}
                >

                  <div className="safety-tracker-icon">
                    {completed ? '✓' : index + 1}
                  </div>

                  <div className="safety-tracker-content">

                    <strong>{stage.title}</strong>

                    <p>{stage.description}</p>

                    {historyEntry && (

                      <small className="safety-tracker-time">

                        {new Date(
                          historyEntry.timestamp
                        ).toLocaleTimeString('en-ZA', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}

                      </small>

                    )}

                  </div>

                </div>

              )
            })}

          </div>

        </div>

      )}

      {/* STUDENT IDENTIFICATION */}

      <div className="safety-information-card">

        <h2>Student Identification</h2>

        <div className="safety-information-row">

          <div className="safety-info-icon">ID</div>

          <div>

            <small>STUDENT NAME</small>

            <strong>
              {request?.studentName || studentName}
            </strong>

          </div>

        </div>

        <div className="safety-information-row">

          <div className="safety-info-icon">#</div>

          <div>

            <small>STUDENT NUMBER</small>

            <strong>
              {request?.studentNumber ||
                studentNumber ||
                'Not provided'}
            </strong>

          </div>

        </div>

        <div className="safety-information-row">

          <div className="safety-info-icon">▣</div>

          <div>

            <small>IDENTIFICATION SOURCE</small>

            <strong>UniTap Digital ID — Demo</strong>

          </div>

        </div>

      </div>

      {/* LOCATION INFORMATION */}

      <div className="safety-information-card">

        <h2>Emergency Location</h2>

        <div className="safety-information-row">

          <div className="safety-info-icon">◎</div>

          <div>

            <small>LOCATION STATUS</small>

            <strong>
              {locating
                ? 'Requesting your location...'
                : request?.locationMessage ||
                  'Requested when SOS is activated'}
            </strong>

          </div>

        </div>

        {location && (

          <div className="safety-coordinates">

            <div>

              <small>LATITUDE</small>

              <strong>
                {location.latitude.toFixed(6)}
              </strong>

            </div>

            <div>

              <small>LONGITUDE</small>

              <strong>
                {location.longitude.toFixed(6)}
              </strong>

            </div>

            <div>

              <small>ESTIMATED ACCURACY</small>

              <strong>
                ±{Math.round(location.accuracy)} m
              </strong>

            </div>

          </div>

        )}

        <p className="safety-privacy-note">
          Location is requested only when SOS is activated.
          Request information is held temporarily in the
          application's shared memory. No information is
          sent to campus security. The operator map uses
          external OpenStreetMap tiles, which may reveal
          the approximate displayed map area to its provider.
        </p>

      </div>

      {/* REQUEST SUMMARY */}

      {request && (

        <div className="security-demo-card">

          <span className="security-demo-label">
            CONNECTED DEMONSTRATION
          </span>

          <h2>Security Request Summary</h2>

          <p>
            The student interface and Security Control
            Centre share the same simulated request.
          </p>

          <div className="security-request-details">

            <div>

              <span>Request type</span>

              <strong>Student SOS — Demo</strong>

            </div>

            <div>

              <span>Reference</span>

              <strong>{reference}</strong>

            </div>

            <div>

              <span>Student</span>

              <strong>{request.studentName}</strong>

            </div>

            <div>

              <span>Student number</span>

              <strong>
                {request.studentNumber || 'Not provided'}
              </strong>

            </div>

            <div>

              <span>Time created</span>

              <strong>
                {new Date(
                  request.createdAt
                ).toLocaleString('en-ZA')}
              </strong>

            </div>

            <div>

              <span>Location</span>

              <strong>
                {location
                  ? 'Coordinates available'
                  : 'Unavailable'}
              </strong>

            </div>

            <div>

              <span>Status</span>

              <strong className="safety-summary-status">
                {status}
              </strong>

            </div>

          </div>

          <button
            className="security-acknowledge-button"
            onClick={openSecurityDashboard}
          >
            View Security Control Centre
          </button>

        </div>

      )}

      {/* EMERGENCY GUIDANCE */}

      <div className="safety-information-card">

        <h2>Need real assistance?</h2>

        <p className="safety-emergency-guidance">
          In a real emergency, contact Campus
          Protection Services or the appropriate
          emergency services directly. This prototype
          does not contact emergency responders.
        </p>

      </div>

      <p className="safety-footer">
        UniTap Campus Safety · Prototype
      </p>

    </div>

  )
}
