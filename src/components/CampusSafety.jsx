
import { useState, useEffect, useRef } from 'react'
import '../CampusSafety.css'

export default function CampusSafety({
  studentName = 'Demo Student',
  studentNumber = '',
  onBack
}) {

  const [status, setStatus] = useState('idle')
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [location, setLocation] = useState(null)
  const [locationMessage, setLocationMessage] = useState('')
  const [requestTime, setRequestTime] = useState('')
  const [reference, setReference] = useState('')

  const holdTimer = useRef(null)
  const holdStarted = useRef(0)
  const requestVersion = useRef(0)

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

  // CREATE SIMULATED EMERGENCY REQUEST

  const activateSOS = () => {

    stopHolding()

    const currentRequest = ++requestVersion.current

    setStatus('locating')
    setLocation(null)
    setLocationMessage('Requesting your location...')

    setRequestTime(
      new Date().toLocaleString('en-ZA')
    )

    setReference(`DEMO-${Date.now().toString().slice(-8)}`)

    const finishRequest = (coordinates, message) => {

      if (currentRequest !== requestVersion.current) {
        return
      }

      setLocation(coordinates)
      setLocationMessage(message)
      setStatus('pending')
    }

    if (!navigator.geolocation) {

      finishRequest(
        null,
        'Location services are unavailable.'
      )

      return
    }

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
  }

  // THREE-SECOND HOLD

  const startHolding = () => {

    if (status !== 'idle' || holdTimer.current) {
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

  // SIMULATED SECURITY ACKNOWLEDGEMENT

  const acknowledgeRequest = () => {

    if (status === 'pending') {
      setStatus('acknowledged')
    }
  }

  // CANCEL REQUEST

  const cancelRequest = () => {

    requestVersion.current += 1

    stopHolding()
    setStatus('cancelled')
  }

  // RESET DEMONSTRATION

  const resetRequest = () => {

    requestVersion.current += 1

    stopHolding()

    setStatus('idle')
    setLocation(null)
    setLocationMessage('')
    setRequestTime('')
    setReference('')
  }

  const handleBack = () => {

    requestVersion.current += 1
    stopHolding()

    onBack?.()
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

      {/* PROTOTYPE WARNING */}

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

      {/* PENDING REQUEST */}

      {status === 'pending' && (

        <div
          className="safety-status-card"
          role="status"
        >

          <div className="safety-status-icon pending">
            !
          </div>

          <span className="safety-status-label">
            SIMULATED REQUEST
          </span>

          <h2>Awaiting acknowledgement</h2>

          <p>
            Your demonstration request has been
            created locally. No real security officer
            has received this request.
          </p>

          <div className="safety-reference">

            <small>REQUEST REFERENCE</small>

            <strong>{reference}</strong>

          </div>

          <button
            className="safety-secondary-button"
            onClick={cancelRequest}
          >
            Cancel Demo Request
          </button>

        </div>

      )}

      {/* ACKNOWLEDGED */}

      {status === 'acknowledged' && (

        <div
          className="safety-status-card"
          role="status"
        >

          <div className="safety-status-icon acknowledged">
            ✓
          </div>

          <span className="safety-status-label">
            SIMULATED ACKNOWLEDGEMENT
          </span>

          <h2>Demo request acknowledged</h2>

          <p>
            The simulated security operator has
            acknowledged your request.
            No real assistance has been dispatched.
          </p>

          <div className="safety-reference">

            <small>REQUEST REFERENCE</small>

            <strong>{reference}</strong>

          </div>

          <button
            className="safety-primary-button"
            onClick={resetRequest}
          >
            End Demonstration
          </button>

        </div>

      )}

      {/* CANCELLED */}

      {status === 'cancelled' && (

        <div
          className="safety-status-card"
          role="status"
        >

          <div className="safety-status-icon cancelled">
            ×
          </div>

          <h2>Request cancelled</h2>

          <p>
            Your simulated emergency request
            has been cancelled.
          </p>

          <button
            className="safety-primary-button"
            onClick={resetRequest}
          >
            Return to Campus Safety
          </button>

        </div>

      )}

      {/* STUDENT IDENTIFICATION */}

      <div className="safety-information-card">

        <h2>Student Identification</h2>

        <div className="safety-information-row">

          <div className="safety-info-icon">
            ID
          </div>

          <div>

            <small>STUDENT NAME</small>

            <strong>{studentName}</strong>

          </div>

        </div>

        <div className="safety-information-row">

          <div className="safety-info-icon">
            #
          </div>

          <div>

            <small>STUDENT NUMBER</small>

            <strong>
              {studentNumber || 'Not provided'}
            </strong>

          </div>

        </div>

        <div className="safety-information-row">

          <div className="safety-info-icon">
            ▣
          </div>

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

          <div className="safety-info-icon">
            ◎
          </div>

          <div>

            <small>LOCATION STATUS</small>

            <strong>
              {locationMessage ||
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
          Location is requested only when you activate
          SOS. In this prototype, it remains in the
          component's temporary memory and is not
          transmitted to campus security.
        </p>

      </div>

      {/* SECURITY OPERATOR DEMONSTRATION */}

      {(status === 'pending' ||
        status === 'acknowledged') && (

        <div className="security-demo-card">

          <span className="security-demo-label">
            OPERATOR SIMULATION
          </span>

          <h2>Security Response Preview</h2>

          <p>
            A preview of the information a security
            operator could receive in a future
            integrated system.
          </p>

          <div className="security-request-details">

            <div>
              <span>Request type</span>
              <strong>Student SOS</strong>
            </div>

            <div>
              <span>Student</span>
              <strong>{studentName}</strong>
            </div>

            <div>
              <span>Student number</span>
              <strong>
                {studentNumber || 'Not provided'}
              </strong>
            </div>

            <div>
              <span>Time</span>
              <strong>{requestTime}</strong>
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
              <strong>
                {status === 'acknowledged'
                  ? 'Acknowledged — Demo'
                  : 'Pending — Demo'}
              </strong>
            </div>

          </div>

          {status === 'pending' && (

            <button
              className="security-acknowledge-button"
              onClick={acknowledgeRequest}
            >
              Simulate Security Acknowledgement
            </button>

          )}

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
