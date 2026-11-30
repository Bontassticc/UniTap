
import { useState } from 'react'

import './App.css'
import './CampusMap.css'

import CampusMap from './components/CampusMap'
import CampusSafety from './components/CampusSafety'
import SecurityDashboard from './components/SecurityDashboard'
import Timetable from './components/Timetable'
import Examinations from './components/Examinations'
import InvigilatorDashboard from './components/InvigilatorDashboard'

import { campusBuildings } from './data/campusBuildings'

import {
  examinationData,
  getExamPassReference
} from './data/examinationData'

function App() {

  // =====================================
  // APP STATE
  // =====================================

  const [loggedIn, setLoggedIn] = useState(false)
  const [accessing, setAccessing] = useState(false)
  const [accessGranted, setAccessGranted] = useState(false)
  const [accessDenied, setAccessDenied] = useState(false)
  const [credentialActive, setCredentialActive] = useState(true)
  const [showHowItWorks, setShowHowItWorks] = useState(false)
  const [showReader, setShowReader] = useState(false)
  const [readerStatus, setReaderStatus] = useState('ready')
  const [activeTab, setActiveTab] = useState('home')
  const [studentNumber, setStudentNumber] = useState('')

  // =====================================
  // CAMPUS NAVIGATION STATE
  // =====================================

  const [mapDestination, setMapDestination] = useState('')
  const [mapReturnTab, setMapReturnTab] = useState('home')

  // =====================================
  // CAMPUS SAFETY STATE
  // =====================================

  const [emergencyRequests, setEmergencyRequests] = useState([])
  const [activeEmergencyId, setActiveEmergencyId] = useState(null)
  const [securityReturnTab, setSecurityReturnTab] = useState('safety')

  const activeEmergencyRequest =
    emergencyRequests.find(
      request => request.id === activeEmergencyId
    ) || null

  const hasActiveEmergency = [
    'pending',
    'acknowledged',
    'responding'
  ].includes(activeEmergencyRequest?.status)

  // =====================================
  // EXAMINATION STATE
  // =====================================

  const [examCheckIns, setExamCheckIns] = useState([])
  const [invigilatorExamId, setInvigilatorExamId] = useState('')
  const [invigilatorReturnTab, setInvigilatorReturnTab] =
    useState('examinations')

  // =====================================
  // ACCESS HISTORY
  // =====================================

  const [accessHistory, setAccessHistory] = useState([
    {
      location: 'Main Campus',
      time: '14:12',
      date: 'Today'
    },
    {
      location: 'Computer Lab',
      time: '16:48',
      date: 'Yesterday'
    },
    {
      location: 'Residence',
      time: '21:03',
      date: '30 Sep'
    }
  ])

  const displayStudentNumber =
    studentNumber.trim() || '12345678'

  const studentName = 'Bonolo Morojele'

  // =====================================
  // LOGIN
  // =====================================

  const handleLogin = () => {
    setLoggedIn(true)
  }

  // =====================================
  // CAMPUS ACCESS
  // =====================================

  const handleAccess = () => {

    setAccessing(true)
    setAccessGranted(false)
    setAccessDenied(false)
    setReaderStatus('scanning')

    setTimeout(() => {

      setAccessing(false)

      if (credentialActive) {

        setAccessGranted(true)
        setReaderStatus('granted')

        const newEntry = {
          location: 'Wits Library',
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          }),
          date: 'Today'
        }

        setAccessHistory(previousHistory => [
          newEntry,
          ...previousHistory
        ])

      } else {

        setAccessDenied(true)
        setReaderStatus('denied')

      }

    }, 2500)

  }

  const resetAccess = () => {
    setAccessGranted(false)
    setAccessDenied(false)
    setReaderStatus('ready')
  }

  // =====================================
  // CREDENTIAL MANAGEMENT
  // =====================================

  const suspendCredential = () => {
    setCredentialActive(false)
  }

  const activateCredential = () => {
    setCredentialActive(true)
  }

  // =====================================
  // CAMPUS MAP NAVIGATION
  // =====================================

  const openCampusMap = () => {

    setMapDestination('')
    setMapReturnTab('home')
    setActiveTab('map')

  }

  const navigateToBuilding = (
    venue,
    returnTab = 'timetable'
  ) => {

    const normalise = value =>
      String(value || '')
        .trim()
        .toLowerCase()
        .replace(/\s+building$/, '')

    const building = campusBuildings.find(
      item =>
        item.id === venue ||
        normalise(item.name) === normalise(venue)
    )

    setMapDestination(building?.id || venue)
    setMapReturnTab(returnTab)
    setActiveTab('map')

  }

  const closeCampusMap = () => {

    setMapDestination('')
    setActiveTab(mapReturnTab)

  }

  const mapBackLabel =
    mapReturnTab === 'timetable'
      ? '← Back to Timetable'
      : mapReturnTab === 'examinations'
        ? '← Back to Examinations'
        : '← Back to Home'

  // =====================================
  // CAMPUS SAFETY REQUESTS
  // =====================================

  const createEmergencyRequest = request => {

    if (!request?.id || hasActiveEmergency) {
      return
    }

    setEmergencyRequests(previousRequests => {

      if (
        previousRequests.some(
          item => item.id === request.id
        )
      ) {
        return previousRequests
      }

      return [
        request,
        ...previousRequests
      ]

    })

    setActiveEmergencyId(request.id)

  }

  const updateEmergencyStatus = (
    requestId,
    nextStatus
  ) => {

    const allowedTransitions = {
      pending: [
        'acknowledged',
        'cancelled'
      ],
      acknowledged: [
        'responding',
        'cancelled'
      ],
      responding: [
        'resolved',
        'cancelled'
      ],
      resolved: [],
      cancelled: []
    }

    const timestamp = new Date().toISOString()

    setEmergencyRequests(previousRequests =>
      previousRequests.map(request => {

        if (request.id !== requestId) {
          return request
        }

        const allowed =
          allowedTransitions[request.status] || []

        if (!allowed.includes(nextStatus)) {
          return request
        }

        return {
          ...request,
          status: nextStatus,
          updatedAt: timestamp,
          history: [
            ...(request.history || []),
            {
              status: nextStatus,
              timestamp
            }
          ]
        }

      })
    )

  }

  const cancelEmergencyRequest = requestId => {

    updateEmergencyStatus(
      requestId,
      'cancelled'
    )

  }

  const resetEmergencyRequest = () => {

    if (
      activeEmergencyRequest &&
      ['resolved', 'cancelled'].includes(
        activeEmergencyRequest.status
      )
    ) {
      setActiveEmergencyId(null)
    }

  }

  const openSecurityDashboard = (
    returnTab = 'safety'
  ) => {

    setSecurityReturnTab(returnTab)
    setActiveTab('security')

  }

  const closeSecurityDashboard = () => {
    setActiveTab(securityReturnTab)
  }

  // =====================================
  // EXAMINATION VERIFICATION
  // =====================================

  const openInvigilatorDashboard = (
    examId = '',
    returnTab = 'examinations'
  ) => {

    setInvigilatorExamId(examId)
    setInvigilatorReturnTab(returnTab)
    setActiveTab('invigilator')

  }

  const closeInvigilatorDashboard = () => {

    setActiveTab(invigilatorReturnTab)

  }

  const recordExamCheckIn = entry => {

    if (!entry?.examId || !credentialActive) {
      return
    }

    if (
      entry.studentNumber !== displayStudentNumber
    ) {
      return
    }

    const exam = examinationData.find(
      item => item.id === entry.examId
    )

    if (!exam || exam.eligibility !== 'eligible') {
      return
    }

    const newCheckIn = {
      id: `${exam.id}-${displayStudentNumber}`,
      examId: exam.id,
      module: exam.module,
      moduleCode: exam.moduleCode,
      studentName,
      studentNumber: displayStudentNumber,
      venue: exam.venue,
      seat: exam.seat,
      reference: getExamPassReference(
        exam.id,
        displayStudentNumber
      ),
      checkedInAt: new Date().toISOString()
    }

    setExamCheckIns(previousCheckIns => {

      const duplicate = previousCheckIns.some(
        item =>
          item.examId === exam.id &&
          item.studentNumber === displayStudentNumber
      )

      if (duplicate) {
        return previousCheckIns
      }

      return [
        newCheckIn,
        ...previousCheckIns
      ]

    })

  }

  // =====================================
  // BOTTOM NAVIGATION
  // =====================================

  const BottomNav = () => (

    <nav className="bottom-nav">

      <button
        className={
          activeTab === 'home'
            ? 'nav-item active'
            : 'nav-item'
        }
        onClick={() => setActiveTab('home')}
      >
        <span>⌂</span>
        <small>Home</small>
      </button>

      <button
        className={
          activeTab === 'access'
            ? 'nav-item active'
            : 'nav-item'
        }
        onClick={() => setActiveTab('access')}
      >
        <span>◉</span>
        <small>Access</small>
      </button>

      <button
        className={
          activeTab === 'id'
            ? 'nav-item active'
            : 'nav-item'
        }
        onClick={() => setActiveTab('id')}
      >
        <span>▣</span>
        <small>Digital ID</small>
      </button>

      <button
        className={
          activeTab === 'settings'
            ? 'nav-item active'
            : 'nav-item'
        }
        onClick={() => setActiveTab('settings')}
      >
        <span>⚙</span>
        <small>Settings</small>
      </button>

    </nav>

  )

  // =====================================
  // LOGIN SCREEN
  // =====================================

  if (!loggedIn) {

    return (

      <div className="app">

        <div className="login-card">

          <div className="logo-mark">U</div>

          <div className="login-heading">

            <span className="eyebrow">
              DIGITAL CAMPUS IDENTITY
            </span>

            <h1>UniTap</h1>

            <p className="tagline">
              Your campus. Your identity. One tap.
            </p>

          </div>

          <div className="form-group">

            <label htmlFor="university">
              University
            </label>

            <select id="university">
              <option>Wits University</option>
              <option>University of Cape Town</option>
              <option>University of Pretoria</option>
            </select>

          </div>

          <div className="form-group">

            <label htmlFor="student-number">
              Student number
            </label>

            <input
              id="student-number"
              type="text"
              placeholder="Enter student number"
              value={studentNumber}
              onChange={event =>
                setStudentNumber(event.target.value)
              }
            />

          </div>

          <button
            className="login-button"
            onClick={handleLogin}
          >
            Continue
          </button>

          <p className="demo-text">
            UniTap Demo · Prototype
          </p>

        </div>

      </div>

    )

  }

  // =====================================
  // HOW IT WORKS
  // =====================================

  if (showHowItWorks) {

    return (

      <div className="how-screen">

        <div className="how-header">

          <button
            className="back-button"
            aria-label="Go back"
            onClick={() => setShowHowItWorks(false)}
          >
            ←
          </button>

          <div>
            <span className="how-label">UNiTAP</span>
            <h1>How It Works</h1>
          </div>

        </div>

        <p className="how-intro">
          UniTap connects your university identity to a
          digital credential on your phone.
        </p>

        <div className="how-flow">

          <div className="flow-step">

            <div className="flow-icon">📱</div>

            <div>
              <span>01</span>
              <h2>Your Phone</h2>
              <p>
                Your phone stores your UniTap digital
                credential in the proposed system.
              </p>
            </div>

          </div>

          <div className="flow-line"></div>

          <div className="flow-step">

            <div className="flow-icon">🪪</div>

            <div>
              <span>02</span>
              <h2>Digital Credential</h2>
              <p>
                Your university identity is linked to an
                authorised digital credential.
              </p>
            </div>

          </div>

          <div className="flow-line"></div>

          <div className="flow-step">

            <div className="flow-icon">📡</div>

            <div>
              <span>03</span>
              <h2>Campus Reader</h2>
              <p>
                Your phone communicates with a compatible
                access reader when you tap.
              </p>
            </div>

          </div>

          <div className="flow-line"></div>

          <div className="flow-step">

            <div className="flow-icon">🔐</div>

            <div>
              <span>04</span>
              <h2>Credential Verification</h2>
              <p>
                The system checks whether your credential
                is valid and authorised for that location.
              </p>
            </div>

          </div>

          <div className="flow-line"></div>

          <div className="flow-step final-step">

            <div className="flow-icon">✓</div>

            <div>
              <span>05</span>
              <h2>Access Decision</h2>
              <p>
                If everything is valid, access is granted.
                If not, access is denied.
              </p>
            </div>

          </div>

        </div>

        <div className="prototype-note">

          <strong>Prototype concept</strong>

          <p>
            This demonstration simulates the student
            experience. It is not connected to university
            systems or live access-control infrastructure.
          </p>

        </div>

      </div>

    )

  }

  // =====================================
  // ACCESS SCANNING
  // =====================================

  if (accessing) {

    return (

      <div className="access-screen">

        <div className="access-container">

          <div className="nfc-animation">📡</div>

          <h1>Scanning...</h1>

          <p className="access-location">
            Wits University · Library
          </p>

          <div className="loading-bar">
            <div className="loading-progress"></div>
          </div>

          <p className="verification-text">
            Verifying digital credential
          </p>

        </div>

      </div>

    )

  }

  // =====================================
  // ACCESS GRANTED
  // =====================================

  if (accessGranted) {

    return (

      <div className="access-screen">

        <div className="access-container">

          <div className="success-icon">✓</div>

          <h1>Access Granted</h1>

          <p className="access-location">
            Wits University · Library
          </p>

          <div className="verification-card">

            <div className="verification-row">
              <span>Student</span>
              <strong>{studentName}</strong>
            </div>

            <div className="verification-row">
              <span>Credential</span>
              <strong>Verified</strong>
            </div>

            <div className="verification-row">
              <span>Status</span>
              <strong>Active</strong>
            </div>

          </div>

          <p className="verified-message">
            Your digital credential has been successfully
            verified in this simulation.
          </p>

          <button
            className="access-button"
            onClick={resetAccess}
          >
            Done
          </button>

        </div>

      </div>

    )

  }

  // =====================================
  // ACCESS DENIED
  // =====================================

  if (accessDenied) {

    return (

      <div className="access-screen">

        <div className="access-container">

          <div className="denied-icon">✕</div>

          <h1>Access Denied</h1>

          <p className="access-location">
            Wits University · Library
          </p>

          <div className="verification-card">

            <div className="verification-row">
              <span>Student</span>
              <strong>{studentName}</strong>
            </div>

            <div className="verification-row">
              <span>Credential</span>
              <strong>Suspended</strong>
            </div>

            <div className="verification-row">

              <span>Access</span>

              <strong className="denied-text">
                Not Authorised
              </strong>

            </div>

          </div>

          <p className="verified-message">
            Your digital credential is currently suspended.
          </p>

          <button
            className="access-button"
            onClick={resetAccess}
          >
            Return to UniTap
          </button>

        </div>

      </div>

    )

  }

  // =====================================
  // SIMULATED ACCESS READER
  // =====================================

  if (showReader) {

    return (

      <div className="reader-screen">

        <div className="reader-header">

          <button
            className="back-button"
            aria-label="Go back"
            onClick={() => setShowReader(false)}
          >
            ←
          </button>

          <div>
            <span className="how-label">UNiTAP</span>
            <h1>Access Reader</h1>
          </div>

        </div>

        <div className={`reader-device ${readerStatus}`}>

          <div className="reader-brand">UNiTAP</div>

          <div className="reader-light"></div>

          <div className="reader-icon">

            {readerStatus === 'ready' && '📡'}
            {readerStatus === 'scanning' && '📱'}
            {readerStatus === 'granted' && '✓'}
            {readerStatus === 'denied' && '✕'}

          </div>

          <h2>

            {readerStatus === 'ready' && 'READY TO TAP'}
            {readerStatus === 'scanning' && 'SCANNING'}
            {readerStatus === 'granted' && 'ACCESS GRANTED'}
            {readerStatus === 'denied' && 'ACCESS DENIED'}

          </h2>

          <p>

            {readerStatus === 'ready' &&
              'Hold your phone near the reader'}

            {readerStatus === 'scanning' &&
              'Verifying digital credential...'}

            {readerStatus === 'granted' &&
              'Credential verified successfully'}

            {readerStatus === 'denied' &&
              'Credential is not authorised'}

          </p>

        </div>

        <div className="reader-info">

          <span>LOCATION</span>

          <strong>Wits Library</strong>

        </div>

        <div className="reader-demo-note">

          <strong>Simulated access reader</strong>

          <p>
            This reader is part of the UniTap prototype.
            A production version would connect to compatible
            campus access-control infrastructure.
          </p>

        </div>

      </div>

    )

  }

  // =====================================
  // SECURITY CONTROL CENTRE
  // =====================================

  if (activeTab === 'security') {

    return (

      <SecurityDashboard
        requests={emergencyRequests}
        onUpdateStatus={updateEmergencyStatus}
        onBack={closeSecurityDashboard}
      />

    )

  }

  // =====================================
  // INVIGILATOR DASHBOARD
  // =====================================

  if (activeTab === 'invigilator') {

    return (

      <InvigilatorDashboard
        studentName={studentName}
        studentNumber={displayStudentNumber}
        credentialActive={credentialActive}
        initialExamId={invigilatorExamId}
        checkIns={examCheckIns}
        onCheckIn={recordExamCheckIn}
        onBack={closeInvigilatorDashboard}
      />

    )

  }

  // =====================================
  // CAMPUS MAP TAB
  // =====================================

  if (activeTab === 'map') {

    return (

      <div className="mobile-app">

        <button
          className="map-back-button"
          onClick={closeCampusMap}
        >
          {mapBackLabel}
        </button>

        <CampusMap
          initialDestination={mapDestination}
          destinationSource={mapReturnTab}
        />

        <BottomNav />

      </div>

    )

  }

  // =====================================
  // CAMPUS SAFETY TAB
  // =====================================

  if (activeTab === 'safety') {

    return (

      <div className="mobile-app">

        <CampusSafety
          studentName={studentName}
          studentNumber={displayStudentNumber}
          request={activeEmergencyRequest}
          onCreateRequest={createEmergencyRequest}
          onCancelRequest={cancelEmergencyRequest}
          onResetRequest={resetEmergencyRequest}
          onOpenSecurity={() =>
            openSecurityDashboard('safety')
          }
          onBack={() => setActiveTab('home')}
        />

        <BottomNav />

      </div>

    )

  }

  // =====================================
  // ACADEMIC TIMETABLE TAB
  // =====================================

  if (activeTab === 'timetable') {

    return (

      <div className="mobile-app">

        <Timetable
          studentName={studentName}
          onNavigateToBuilding={venue =>
            navigateToBuilding(venue, 'timetable')
          }
          onBack={() => setActiveTab('home')}
        />

        <BottomNav />

      </div>

    )

  }

  // =====================================
  // EXAMINATIONS TAB
  // =====================================

  if (activeTab === 'examinations') {

    return (

      <div className="mobile-app">

        <Examinations
          studentName={studentName}
          studentNumber={displayStudentNumber}
          credentialActive={credentialActive}
          checkIns={examCheckIns}
          onNavigateToBuilding={venue =>
            navigateToBuilding(venue, 'examinations')
          }
          onOpenInvigilator={examId =>
            openInvigilatorDashboard(
              examId,
              'examinations'
            )
          }
          onBack={() => setActiveTab('home')}
        />

        <BottomNav />

      </div>

    )

  }

  // =====================================
  // ACCESS TAB
  // =====================================

  if (activeTab === 'access') {

    return (

      <div className="mobile-app">

        <div className="page-header">

          <span className="eyebrow">UNiTAP</span>

          <h1>Campus Access</h1>

          <p>
            Use your digital credential to access campus
            spaces.
          </p>

        </div>

        <div className="access-main-card">

          <div className="access-symbol">📡</div>

          <h2>Ready to tap</h2>

          <p>
            Hold your phone near a compatible UniTap reader.
          </p>

          <button
            className="access-button"
            onClick={handleAccess}
          >
            Tap to Access
          </button>

        </div>

        <div className="access-info-card">

          <span>CURRENT CREDENTIAL</span>

          <div className="access-info-row">

            <strong>{studentName}</strong>

            <span
              className={
                credentialActive
                  ? 'status-badge active'
                  : 'status-badge suspended'
              }
            >

              {credentialActive
                ? 'ACTIVE'
                : 'SUSPENDED'}

            </span>

          </div>

        </div>

        <button
          className="secondary-card-button"
          onClick={() => setShowHowItWorks(true)}
        >
          How UniTap works →
        </button>

        <button
          className="reader-demo-button"
          onClick={() => setShowReader(true)}
        >
          View Access Reader
        </button>

        <BottomNav />

      </div>

    )

  }

  // =====================================
  // DIGITAL ID TAB
  // =====================================

  if (activeTab === 'id') {

    return (

      <div className="mobile-app">

        <div className="page-header">

          <span className="eyebrow">UNiTAP</span>

          <h1>Digital ID</h1>

          <p>Your university credential.</p>

        </div>

        <div className="digital-id-card">

          <div className="id-card-top">

            <span>UNiTAP</span>

            <span>DIGITAL CREDENTIAL</span>

          </div>

          <div className="id-card-middle">

            <div className="id-avatar">B</div>

            <div>

              <span>STUDENT</span>

              <h2>{studentName}</h2>

              <p>{displayStudentNumber}</p>

            </div>

          </div>

          <div className="id-card-bottom">

            <span>UNIVERSITY CAMPUS</span>

            <span className="id-status">

              ● {credentialActive
                ? 'ACTIVE'
                : 'SUSPENDED'}

            </span>

          </div>

        </div>

        <div className="credential-details">

          <div>

            <span>Credential status</span>

            <strong>
              {credentialActive
                ? 'Active'
                : 'Suspended'}
            </strong>

          </div>

          <div>

            <span>Student number</span>

            <strong>{displayStudentNumber}</strong>

          </div>

          <div>

            <span>Institution</span>

            <strong>University Campus</strong>

          </div>

        </div>

        <div className="credential-management">

          <div className="management-label">

            <strong>Credential security</strong>

            <p>
              Manage your digital credential if your phone
              is lost or stolen.
            </p>

          </div>

          {credentialActive ? (

            <button
              className="suspend-button"
              onClick={suspendCredential}
            >
              Suspend Credential
            </button>

          ) : (

            <button
              className="activate-button"
              onClick={activateCredential}
            >
              Reactivate Credential
            </button>

          )}

        </div>

        <BottomNav />

      </div>

    )

  }

  // =====================================
  // SETTINGS TAB
  // =====================================

  if (activeTab === 'settings') {

    return (

      <div className="mobile-app">

        <div className="page-header">

          <span className="eyebrow">UNiTAP</span>

          <h1>Settings</h1>

          <p>Manage your account and preferences.</p>

        </div>

        <div className="profile-settings-card">

          <div className="settings-avatar">B</div>

          <div>

            <strong>{studentName}</strong>

            <span>{displayStudentNumber}</span>

          </div>

        </div>

        <div className="settings-section">

          <span className="settings-section-title">
            ACCOUNT
          </span>

          <button className="settings-row">

            <span>University</span>

            <strong>University Campus →</strong>

          </button>

          <button className="settings-row">

            <span>Student number</span>

            <strong>{displayStudentNumber} →</strong>

          </button>

        </div>

        <div className="settings-section">

          <span className="settings-section-title">
            SECURITY
          </span>

          <button
            className="settings-row"
            onClick={() => setActiveTab('id')}
          >

            <span>Digital credential</span>

            <strong>
              {credentialActive
                ? 'Active →'
                : 'Suspended →'}
            </strong>

          </button>

          <button
            className="settings-row"
            onClick={() => setShowHowItWorks(true)}
          >

            <span>How UniTap works</span>

            <strong>→</strong>

          </button>

        </div>

        <div className="settings-section">

          <span className="settings-section-title">
            DEMONSTRATION TOOLS
          </span>

          <button
            className="settings-row"
            onClick={() =>
              openSecurityDashboard('settings')
            }
          >

            <span>Security Control Centre</span>

            <strong>Demo →</strong>

          </button>

          <button
            className="settings-row"
            onClick={() =>
              openInvigilatorDashboard('', 'settings')
            }
          >

            <span>Invigilator Dashboard</span>

            <strong>Demo →</strong>

          </button>

        </div>

        <div className="prototype-label">
          UniTap Prototype · Not connected to university
          systems
        </div>

        <BottomNav />

      </div>

    )

  }

  // =====================================
  // HOME DASHBOARD
  // =====================================

  return (

    <div className="mobile-app">

      <div className="top-bar">

        <div>

          <span className="eyebrow">UNiTAP</span>

          <div className="top-title">
            Digital Campus Identity
          </div>

        </div>

        <div className="profile-circle">B</div>

      </div>

      <div className="welcome">

        <span>WELCOME BACK</span>

        <h1>Bonolo 👋</h1>

      </div>

      {/* ACTIVE EMERGENCY */}

      {hasActiveEmergency && (

        <button
          className="secondary-card-button"
          style={{
            background: '#fef2f2',
            color: '#b91c1c',
            border: '1px solid #fecaca',
            marginBottom: '16px'
          }}
          onClick={() => setActiveTab('safety')}
        >
          Active SOS request · Demo →
        </button>

      )}

      {/* DIGITAL STUDENT CARD */}

      <div className="student-card">

        <div className="card-top">

          <span>UNIVERSITY CAMPUS</span>

          <span>DIGITAL ID</span>

        </div>

        <div className="card-content">

          <div>

            <p className="card-label">STUDENT</p>

            <h2>{studentName}</h2>

            <p>{displayStudentNumber}</p>

          </div>

          <div className="card-status">

            <span
              className={
                credentialActive
                  ? 'active-dot'
                  : 'inactive-dot'
              }
            ></span>

            {credentialActive
              ? 'ACTIVE'
              : 'SUSPENDED'}

          </div>

        </div>

        <div className="card-bottom">

          <span>DIGITAL CREDENTIAL</span>

          <span>UNiTAP</span>

        </div>

      </div>

      {/* ACCESS BUTTON */}

      <button
        className="access-button"
        onClick={handleAccess}
      >
        Tap to Access
      </button>

      {/* CAMPUS SERVICES */}

      <section className="services">

        <div className="section-heading">

          <h2>Campus Services</h2>

        </div>

        <div className="service-grid">

          <button
            className="service-item campus-service"
            onClick={openCampusMap}
          >

            <span className="service-icon">🗺️</span>

            <strong>Campus Map</strong>

            <p>Explore your campus</p>

          </button>

          <button
            className="service-item campus-service safety-service"
            onClick={() => setActiveTab('safety')}
          >

            <span className="service-icon">🛡️</span>

            <strong>Campus Safety</strong>

            <p>Emergency assistance and SOS</p>

            {hasActiveEmergency && (
              <small>Active demo request</small>
            )}

          </button>

          <button
            className="service-item campus-service"
            onClick={() => setActiveTab('timetable')}
          >

            <span className="service-icon">📅</span>

            <strong>Timetable</strong>

            <p>Your academic schedule</p>

          </button>

          <button
            className="service-item campus-service"
            onClick={() => setActiveTab('examinations')}
          >

            <span className="service-icon">📋</span>

            <strong>Examinations</strong>

            <p>Exam passes and verification</p>

            {examCheckIns.length > 0 && (

              <small>
                {examCheckIns.length} demo check-in
                {examCheckIns.length !== 1 ? 's' : ''}
              </small>

            )}

          </button>

        </div>

      </section>

      {/* ACCESS HISTORY */}

      <section className="section">

        <div className="section-heading">

          <h2>Access History</h2>

          <span>Recent</span>

        </div>

        <div className="history-card">

          {accessHistory.map((entry, index) => (

            <div
              className="history-item"
              key={`${entry.location}-${entry.time}-${index}`}
            >

              <div className="history-icon">✓</div>

              <div className="history-details">

                <strong>{entry.location}</strong>

                <span>Access granted</span>

              </div>

              <div className="history-time">

                <strong>{entry.time}</strong>

                <span>{entry.date}</span>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* CREDENTIAL MANAGEMENT */}

      <section className="section">

        <div className="section-heading">

          <h2>Credential</h2>

          <span>Security</span>

        </div>

        <div className="credential-management">

          <div className="management-label">

            <strong>Digital credential</strong>

            <p>

              {credentialActive
                ? 'Your credential is active and ready for access.'
                : 'Your credential is suspended and cannot be used for access.'}

            </p>

          </div>

          {credentialActive ? (

            <button
              className="suspend-button"
              onClick={suspendCredential}
            >
              Suspend
            </button>

          ) : (

            <button
              className="activate-button"
              onClick={activateCredential}
            >
              Reactivate
            </button>

          )}

        </div>

      </section>

      {/* HOW IT WORKS */}

      <div className="how-it-works-card">

        <div>

          <span className="how-label">
            UNDERSTAND UNiTAP
          </span>

          <h2>How does UniTap work?</h2>

          <p>
            See how your digital credential connects your
            phone to campus access.
          </p>

        </div>

        <button
          className="how-button"
          onClick={() => setShowHowItWorks(true)}
        >
          Explore →
        </button>

      </div>

      <div className="prototype-label">
        UniTap Prototype · Not connected to university systems
      </div>

      <BottomNav />

    </div>

  )

}

export default App
