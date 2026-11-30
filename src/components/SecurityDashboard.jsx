
import { useState, useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Popup,
  useMap
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import '../SecurityDashboard.css'

const campusCenter = [-26.1915, 28.0295]

const statusLabels = {
  pending: 'Pending',
  acknowledged: 'Acknowledged',
  responding: 'Responding',
  resolved: 'Resolved',
  cancelled: 'Cancelled'
}

function EmergencyMapFocus({ location }) {
  const map = useMap()

  useEffect(() => {
    if (location) {
      map.setView(
        [location.latitude, location.longitude],
        17
      )
    } else {
      map.setView(campusCenter, 16)
    }
  }, [location, map])

  return null
}

export default function SecurityDashboard({
  requests = [],
  onUpdateStatus,
  onBack
}) {

  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)

  const pendingCount = requests.filter(
    request => request.status === 'pending'
  ).length

  const respondingCount = requests.filter(
    request =>
      request.status === 'acknowledged' ||
      request.status === 'responding'
  ).length

  const resolvedCount = requests.filter(
    request => request.status === 'resolved'
  ).length

  const filteredRequests = requests.filter(request => {

    if (filter === 'all') return true

    if (filter === 'active') {
      return [
        'pending',
        'acknowledged',
        'responding'
      ].includes(request.status)
    }

    return request.status === filter
  })

  const selectedRequest =
    filteredRequests.find(
      request => request.id === selectedId
    ) || filteredRequests[0] || null

  const location = selectedRequest?.location

  const validLocation =
    location &&
    Number.isFinite(location.latitude) &&
    Number.isFinite(location.longitude) &&
    Math.abs(location.latitude) <= 90 &&
    Math.abs(location.longitude) <= 180

  const mapPosition = validLocation
    ? [location.latitude, location.longitude]
    : campusCenter

  const formatTime = value => {

    if (!value) return 'Not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return String(value)
    }

    return date.toLocaleString('en-ZA')
  }

  return (

    <div className="security-dashboard">

      {/* HEADER */}

      <header className="security-dashboard-header">

        <button
          className="security-back-button"
          onClick={onBack}
        >
          ← Back to UniTap
        </button>

        <div className="security-brand-row">

          <div className="security-brand-icon">
            U
          </div>

          <div>
            <span>UNITAP CONTROL CENTRE</span>
            <h1>Campus Security</h1>
          </div>

        </div>

        <div className="security-operator">

          <div className="security-operator-avatar">
            S
          </div>

          <div>
            <strong>Security Operator</strong>
            <small>Demonstration account</small>
          </div>

          <span className="security-online-dot" />

        </div>

      </header>

      <main className="security-dashboard-content">

        {/* DEMO WARNING */}

        <div className="security-dashboard-warning">

          <strong>SIMULATION MODE</strong>

          <p>
            This dashboard demonstrates a proposed
            campus emergency response system.
            It is not connected to Campus Protection
            Services or real emergency responders.
          </p>

        </div>

        {/* OVERVIEW */}

        <div className="security-overview-heading">

          <div>
            <span>EMERGENCY MANAGEMENT</span>
            <h2>Operations Overview</h2>
            <p>
              Monitor and manage simulated student
              emergency requests.
            </p>
          </div>

          <span className="security-demo-indicator">
            ● Local Demo
          </span>

        </div>

        {/* STATISTICS */}

        <div className="security-stat-grid">

          <div className="security-stat-card">

            <span>Total Requests</span>

            <strong>{requests.length}</strong>

            <small>Current demo session</small>

          </div>

          <div className="security-stat-card stat-pending">

            <span>Pending Alerts</span>

            <strong>{pendingCount}</strong>

            <small>Awaiting acknowledgement</small>

          </div>

          <div className="security-stat-card stat-responding">

            <span>In Progress</span>

            <strong>{respondingCount}</strong>

            <small>Active simulated responses</small>

          </div>

          <div className="security-stat-card stat-resolved">

            <span>Resolved</span>

            <strong>{resolvedCount}</strong>

            <small>Completed requests</small>

          </div>

        </div>

        {/* MAIN DASHBOARD */}

        <div className="security-workspace">

          {/* INCOMING REQUESTS */}

          <section className="security-panel">

            <div className="security-panel-heading">

              <div>
                <h2>Emergency Requests</h2>
                <p>Student SOS alerts</p>
              </div>

              <span className="security-request-count">
                {filteredRequests.length}
              </span>

            </div>

            <div className="security-filter-row">

              {[
                ['all', 'All'],
                ['pending', 'Pending'],
                ['active', 'Active'],
                ['resolved', 'Resolved']
              ].map(([value, label]) => (

                <button
                  key={value}
                  className={
                    filter === value
                      ? 'security-filter active'
                      : 'security-filter'
                  }
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>

              ))}

            </div>

            {filteredRequests.length === 0 ? (

              <div className="security-empty-state">

                <div className="security-empty-icon">
                  ✓
                </div>

                <h3>No requests to display</h3>

                <p>
                  Simulated student emergency requests
                  will appear here when available.
                </p>

              </div>

            ) : (

              <div className="security-request-list">

                {filteredRequests.map(request => (

                  <button
                    key={request.id}
                    className={`security-request-item ${
                      selectedRequest?.id === request.id
                        ? 'selected'
                        : ''
                    }`}
                    onClick={() =>
                      setSelectedId(request.id)
                    }
                  >

                    <div className="security-alert-icon">
                      !
                    </div>

                    <div className="security-request-summary">

                      <strong>
                        {request.studentName}
                      </strong>

                      <span>
                        {request.reference || request.id}
                      </span>

                      <small>
                        {formatTime(request.createdAt)}
                      </small>

                    </div>

                    <span
                      className={`security-status-badge ${
                        request.status
                      }`}
                    >
                      {statusLabels[request.status] ||
                        request.status}
                    </span>

                  </button>

                ))}

              </div>

            )}

          </section>

          {/* EMERGENCY MAP */}

          <section className="security-panel">

            <div className="security-panel-heading">

              <div>
                <h2>Emergency Location</h2>
                <p>
                  {validLocation
                    ? 'Reported student location'
                    : 'Wits University campus overview'}
                </p>
              </div>

              <span className="security-map-label">
                GPS
              </span>

            </div>

            <div className="security-map-container">

              <MapContainer
                center={mapPosition}
                zoom={16}
                scrollWheelZoom={false}
                className="security-leaflet-map"
              >

                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <EmergencyMapFocus
                  location={validLocation ? location : null}
                />

                {validLocation && (

                  <>

                    {Number.isFinite(location.accuracy) &&
                      location.accuracy > 0 && (

                      <Circle
                        center={mapPosition}
                        radius={location.accuracy}
                        pathOptions={{
                          color: '#dc2626',
                          fillColor: '#dc2626',
                          fillOpacity: 0.12
                        }}
                      />

                    )}

                    <CircleMarker
                      center={mapPosition}
                      radius={11}
                      pathOptions={{
                        color: '#ffffff',
                        weight: 3,
                        fillColor: '#dc2626',
                        fillOpacity: 1
                      }}
                    >

                      <Popup>

                        <strong>Simulated SOS</strong>

                        <p>
                          {selectedRequest.studentName}
                        </p>

                        <p>
                          {selectedRequest.reference ||
                            selectedRequest.id}
                        </p>

                      </Popup>

                    </CircleMarker>

                  </>

                )}

              </MapContainer>

            </div>

            <div className="security-map-footer">

              {validLocation ? (

                <>

                  <span>
                    Latitude: {location.latitude.toFixed(6)}
                  </span>

                  <span>
                    Longitude: {location.longitude.toFixed(6)}
                  </span>

                  <span>
                    Accuracy: {
                      Number.isFinite(location.accuracy)
                        ? `±${Math.round(location.accuracy)} m`
                        : 'Unknown'
                    }
                  </span>

                </>

              ) : (

                <span>
                  No reported emergency location available.
                </span>

              )}

            </div>

          </section>

        </div>

        {/* REQUEST DETAILS */}

        {selectedRequest && (

          <section className="security-panel security-detail-panel">

            <div className="security-panel-heading">

              <div>
                <h2>Emergency Request Details</h2>
                <p>
                  Review student information and manage
                  the simulated response.
                </p>
              </div>

              <span
                className={`security-status-badge ${
                  selectedRequest.status
                }`}
              >
                {statusLabels[selectedRequest.status] ||
                  selectedRequest.status}
              </span>

            </div>

            <div className="security-detail-grid">

              <div className="security-detail-item">
                <span>STUDENT NAME</span>
                <strong>{selectedRequest.studentName}</strong>
              </div>

              <div className="security-detail-item">
                <span>STUDENT NUMBER</span>
                <strong>
                  {selectedRequest.studentNumber ||
                    'Not provided'}
                </strong>
              </div>

              <div className="security-detail-item">
                <span>REQUEST REFERENCE</span>
                <strong>
                  {selectedRequest.reference ||
                    selectedRequest.id}
                </strong>
              </div>

              <div className="security-detail-item">
                <span>REQUEST TYPE</span>
                <strong>Student SOS — Demo</strong>
              </div>

              <div className="security-detail-item">
                <span>TIME RECEIVED</span>
                <strong>
                  {formatTime(selectedRequest.createdAt)}
                </strong>
              </div>

              <div className="security-detail-item">
                <span>LOCATION STATUS</span>
                <strong>
                  {validLocation
                    ? 'Coordinates available'
                    : 'Location unavailable'}
                </strong>
              </div>

            </div>

            {/* RESPONSE TIMELINE */}

            <div className="security-response-section">

              <h3>Response Progress</h3>

              <div className="security-response-timeline">

                {[
                  ['pending', 'Request received'],
                  ['acknowledged', 'Acknowledged'],
                  ['responding', 'Responding'],
                  ['resolved', 'Resolved']
                ].map(([value, label], index, stages) => {

                  const currentIndex = stages.findIndex(
                    stage =>
                      stage[0] === selectedRequest.status
                  )

                  const completed =
                    currentIndex >= index

                  return (

                    <div
                      key={value}
                      className={`security-timeline-step ${
                        completed ? 'completed' : ''
                      }`}
                    >

                      <div className="security-timeline-circle">
                        {completed ? '✓' : index + 1}
                      </div>

                      <span>{label}</span>

                    </div>

                  )
                })}

              </div>

            </div>

            {/* OPERATOR CONTROLS */}

            <div className="security-action-row">

              {selectedRequest.status === 'pending' && (

                <button
                  className="security-action-button acknowledge"
                  disabled={!onUpdateStatus}
                  onClick={() =>
                    onUpdateStatus(
                      selectedRequest.id,
                      'acknowledged'
                    )
                  }
                >
                  Acknowledge Request
                </button>

              )}

              {selectedRequest.status === 'acknowledged' && (

                <button
                  className="security-action-button respond"
                  disabled={!onUpdateStatus}
                  onClick={() =>
                    onUpdateStatus(
                      selectedRequest.id,
                      'responding'
                    )
                  }
                >
                  Simulate Response
                </button>

              )}

              {selectedRequest.status === 'responding' && (

                <button
                  className="security-action-button resolve"
                  disabled={!onUpdateStatus}
                  onClick={() =>
                    onUpdateStatus(
                      selectedRequest.id,
                      'resolved'
                    )
                  }
                >
                  Mark as Resolved
                </button>

              )}

              {selectedRequest.status === 'resolved' && (

                <div className="security-completed-message">
                  ✓ Simulated response completed
                </div>

              )}

              {selectedRequest.status === 'cancelled' && (

                <div className="security-cancelled-message">
                  This demonstration request was cancelled.
                </div>

              )}

            </div>

            <p className="security-action-disclaimer">
              All operator actions are simulated.
              No real security personnel are dispatched.
            </p>

          </section>

        )}

        <footer className="security-dashboard-footer">
          UniTap Security Control Centre · Prototype
        </footer>

      </main>

    </div>

  )
}
