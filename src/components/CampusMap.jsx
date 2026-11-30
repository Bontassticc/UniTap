
import { useState, useEffect, useRef } from 'react'

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Circle,
  CircleMarker,
  useMap
} from 'react-leaflet'

import L from 'leaflet'

import 'leaflet/dist/leaflet.css'

import {
  campusCenter,
  campusBuildings
} from '../data/campusBuildings'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const buildingIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
})

// =====================================
// BUILDING LOOKUP
// =====================================

function findBuilding(value) {

  if (!value) {
    return null
  }

  const normalise = text =>
    String(text || '')
      .trim()
      .toLowerCase()
      .replace(/\s+building$/, '')

  return campusBuildings.find(
    building =>
      building.id === value ||
      normalise(building.name) === normalise(value)
  ) || null

}

// =====================================
// MAP CAMERA
// =====================================

function MapFocus({
  building,
  userLocation,
  route
}) {

  const map = useMap()

  useEffect(() => {

    if (route.length > 0) {

      map.fitBounds(
        L.latLngBounds(route),
        {
          padding: [35, 35],
          maxZoom: 18
        }
      )

    } else if (
      building &&
      userLocation &&
      L.latLng(userLocation).distanceTo(
        L.latLng(campusCenter)
      ) <= 3000
    ) {

      map.fitBounds(
        L.latLngBounds([
          building.coordinates,
          userLocation
        ]),
        {
          padding: [35, 35],
          maxZoom: 18
        }
      )

    } else if (building) {

      map.flyTo(
        building.coordinates,
        18,
        {
          duration: 1.2
        }
      )

    } else if (userLocation) {

      map.flyTo(
        userLocation,
        18,
        {
          duration: 1.2
        }
      )

    }

  }, [
    building,
    userLocation,
    route,
    map
  ])

  return null

}

// =====================================
// DISTANCE FORMATTING
// =====================================

function formatDistance(meters) {

  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`
  }

  return `${Math.round(meters)} m`

}

// =====================================
// WALKING INSTRUCTIONS
// =====================================

function getInstruction(step) {

  const type = step.maneuver?.type
  const modifier = step.maneuver?.modifier
  const name = step.name

  const road = name
    ? ` onto ${name}`
    : ''

  if (type === 'depart') {

    return name
      ? `Start walking along ${name}`
      : 'Start walking along the path'

  }

  if (type === 'arrive') {
    return 'Arrive at your destination'
  }

  if (
    type === 'roundabout' ||
    type === 'rotary'
  ) {

    return step.maneuver?.exit
      ? `Take exit ${step.maneuver.exit} at the roundabout`
      : 'Continue through the roundabout'

  }

  if (modifier === 'left') {
    return `Turn left${road}`
  }

  if (modifier === 'right') {
    return `Turn right${road}`
  }

  if (modifier === 'slight left') {
    return `Bear left${road}`
  }

  if (modifier === 'slight right') {
    return `Bear right${road}`
  }

  if (modifier === 'sharp left') {
    return `Turn sharply left${road}`
  }

  if (modifier === 'sharp right') {
    return `Turn sharply right${road}`
  }

  if (modifier === 'uturn') {
    return 'Turn around'
  }

  return name
    ? `Continue along ${name}`
    : 'Continue along the path'

}

// =====================================
// MAIN COMPONENT
// =====================================

export default function CampusMap({
  initialDestination = '',
  destinationSource = 'home'
}) {

  const [search, setSearch] = useState('')
  const [campus, setCampus] = useState('All')

  const [selectedBuilding, setSelectedBuilding] =
    useState(() =>
      findBuilding(initialDestination)
    )

  const [userLocation, setUserLocation] =
    useState(null)

  const [locationAccuracy, setLocationAccuracy] =
    useState(null)

  const [locating, setLocating] =
    useState(false)

  const [startPoint, setStartPoint] =
    useState('')

  const [destination, setDestination] =
    useState(() =>
      findBuilding(initialDestination)?.id || ''
    )

  const [route, setRoute] =
    useState([])

  const [routeDetails, setRouteDetails] =
    useState(null)

  const [directions, setDirections] =
    useState([])

  const [loadingRoute, setLoadingRoute] =
    useState(false)

  const [error, setError] = useState(() => {

    if (
      initialDestination &&
      !findBuilding(initialDestination)
    ) {

      return 'The selected venue could not be matched. Please select a destination manually.'

    }

    return ''

  })

  const routeRequest = useRef(null)
  const locationRequest = useRef(0)

  const initialBuilding =
    findBuilding(initialDestination)

  const fromExaminations =
    destinationSource === 'examinations'

  const fromTimetable =
    destinationSource === 'timetable'

  const destinationLabel = fromExaminations
    ? '📋 DESTINATION FROM EXAMINATIONS'
    : fromTimetable
      ? '📅 DESTINATION FROM TIMETABLE'
      : '📍 SELECTED DESTINATION'

  const destinationDescription = fromExaminations
    ? 'Your examination venue has been selected. Choose your starting point or use your current location to calculate a walking route.'
    : fromTimetable
      ? 'Your lecture venue has been selected. Choose your starting point or use your current location to calculate a walking route.'
      : 'Choose your starting point to calculate a walking route to this building.'

  // =====================================
  // CANCEL REQUESTS WHEN LEAVING MAP
  // =====================================

  useEffect(() => {

    return () => {

      routeRequest.current?.abort()
      locationRequest.current += 1

    }

  }, [])

  // =====================================
  // FILTER BUILDINGS
  // =====================================

  const filteredBuildings = campusBuildings.filter(
    building =>
      building.name
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (
        campus === 'All' ||
        building.campus === campus
      )
  )

  // =====================================
  // CLEAR EXISTING ROUTE
  // =====================================

  const clearRoute = () => {

    routeRequest.current?.abort()
    routeRequest.current = null

    setRoute([])
    setRouteDetails(null)
    setDirections([])
    setLoadingRoute(false)
    setError('')

  }

  // =====================================
  // GET STUDENT LOCATION
  // =====================================

  const findMyLocation = () => {

    setError('')

    if (!navigator.geolocation) {

      setError(
        'Location services are not supported by your browser.'
      )

      return

    }

    setLocating(true)

    const requestId = ++locationRequest.current

    navigator.geolocation.getCurrentPosition(

      position => {

        if (
          requestId !== locationRequest.current
        ) {
          return
        }

        clearRoute()

        const coordinates = [
          position.coords.latitude,
          position.coords.longitude
        ]

        setUserLocation(coordinates)

        setLocationAccuracy(
          position.coords.accuracy
        )

        setStartPoint('current-location')

        setLocating(false)

      },

      locationError => {

        if (
          requestId !== locationRequest.current
        ) {
          return
        }

        setLocating(false)

        if (locationError.code === 1) {

          setError(
            'Location permission was denied. Please enable it or select a starting building.'
          )

        } else {

          setError(
            'Unable to find your location. Please select a starting building instead.'
          )

        }

      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }

    )

  }

  // =====================================
  // SELECT DESTINATION
  // =====================================

  const selectBuilding = building => {

    clearRoute()

    setSelectedBuilding({
      ...building
    })

    setDestination(building.id)

  }

  // =====================================
  // CALCULATE WALKING ROUTE
  // =====================================

  const calculateRoute = async () => {

    clearRoute()

    if (!startPoint || !destination) {

      setError(
        'Please select a starting point and destination.'
      )

      return

    }

    let startingCoordinates

    if (startPoint === 'current-location') {

      if (!userLocation) {

        setError(
          'Please use the Use My Location button first.'
        )

        return

      }

      startingCoordinates = userLocation

      const distanceFromCampus = L.latLng(
        userLocation
      ).distanceTo(
        L.latLng(campusCenter)
      )

      if (distanceFromCampus > 3000) {

        setError(
          'You appear to be outside the campus area. Select a starting building to demonstrate campus navigation.'
        )

        return

      }

    } else {

      const startingBuilding =
        campusBuildings.find(
          building =>
            building.id === startPoint
        )

      startingCoordinates =
        startingBuilding?.coordinates

    }

    const destinationBuilding =
      campusBuildings.find(
        building =>
          building.id === destination
      )

    if (
      !startingCoordinates ||
      !destinationBuilding
    ) {

      setError(
        'Unable to identify the selected locations.'
      )

      return

    }

    if (startPoint === destination) {

      setError(
        'Your starting point and destination are the same.'
      )

      return

    }

    const endingCoordinates =
      destinationBuilding.coordinates

    setLoadingRoute(true)

    const controller = new AbortController()

    routeRequest.current = controller

    try {

      const start =
        `${startingCoordinates[1]},${startingCoordinates[0]}`

      const end =
        `${endingCoordinates[1]},${endingCoordinates[0]}`

      const url =
        `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${start};${end}?overview=full&geometries=geojson&steps=true`

      const response = await fetch(url, {
        signal: controller.signal
      })

      if (!response.ok) {

        throw new Error(
          'Routing service unavailable'
        )

      }

      const data = await response.json()

      if (
        data.code !== 'Ok' ||
        !data.routes?.length
      ) {

        throw new Error(
          'No walking route found'
        )

      }

      if (controller.signal.aborted) {
        return
      }

      const walkingRoute = data.routes[0]

      const routeCoordinates =
        walkingRoute.geometry.coordinates.map(
          coordinate => [
            coordinate[1],
            coordinate[0]
          ]
        )

      const routeSteps =
        walkingRoute.legs.flatMap(
          leg => leg.steps || []
        )

      setRoute(routeCoordinates)

      setRouteDetails({
        distance: walkingRoute.distance,
        duration: walkingRoute.duration,
        destination: destinationBuilding.name
      })

      setDirections(routeSteps)

    } catch (routeError) {

      if (
        routeError.name !== 'AbortError' &&
        routeRequest.current === controller
      ) {

        setError(
          'Unable to calculate a walking route. Please check your internet connection or try again later.'
        )

      }

    } finally {

      if (routeRequest.current === controller) {

        setLoadingRoute(false)
        routeRequest.current = null

      }

    }

  }

  // =====================================
  // STARTING BUILDING
  // =====================================

  const startingBuilding =
    campusBuildings.find(
      building =>
        building.id === startPoint
    )

  return (

    <div className="campus-map-page">

      {/* PAGE HEADER */}

      <div className="page-header">

        <span className="eyebrow">
          EXPLORE WITS
        </span>

        <h1>Campus Map</h1>

        <p>
          Find your way around Braamfontein Campus.
        </p>

      </div>

      {/* PRESELECTED ACADEMIC DESTINATION */}

      {initialBuilding &&
        destination === initialBuilding.id && (

        <div
          style={{
            background: '#edf3fa',
            border: '1px solid #dbeafe',
            borderRadius: '14px',
            padding: '16px',
            marginBottom: '16px',
            color: '#173b70'
          }}
        >

          <span
            style={{
              display: 'block',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '1px',
              marginBottom: '8px'
            }}
          >
            {destinationLabel}
          </span>

          <strong
            style={{
              display: 'block',
              fontSize: '16px',
              marginBottom: '6px'
            }}
          >
            {initialBuilding.name}
          </strong>

          <p
            style={{
              fontSize: '12px',
              lineHeight: 1.7,
              margin: 0
            }}
          >
            {destinationDescription}
          </p>

        </div>

      )}

      {/* NAVIGATION PANEL */}

      <div className="navigation-panel">

        <div className="navigation-heading">

          <span className="navigation-heading-icon">
            ↗
          </span>

          <div>

            <h2>Plan your journey</h2>

            <p>Find a walking route across campus.</p>

          </div>

        </div>

        <button
          className="location-button"
          onClick={findMyLocation}
          disabled={locating}
        >

          {locating
            ? 'Finding your location...'
            : '◎ Use My Location'}

        </button>

        {userLocation && (

          <div className="location-confirmation">

            <span className="location-dot"></span>

            Location found

            {locationAccuracy !== null && (

              <small>

                {' '}· Accuracy ±
                {Math.round(locationAccuracy)} m

              </small>

            )}

          </div>

        )}

        {/* STARTING POINT */}

        <div className="navigation-field">

          <label htmlFor="start-point">
            STARTING POINT
          </label>

          <select
            id="start-point"
            value={startPoint}
            onChange={event => {

              clearRoute()

              setStartPoint(event.target.value)

            }}
          >

            <option value="">
              Select starting point
            </option>

            {userLocation && (

              <option value="current-location">
                My current location
              </option>

            )}

            {campusBuildings.map(building => (

              <option
                key={building.id}
                value={building.id}
              >
                {building.name}
              </option>

            ))}

          </select>

        </div>

        {/* DESTINATION */}

        <div className="navigation-field">

          <label htmlFor="destination">
            DESTINATION
          </label>

          <select
            id="destination"
            value={destination}
            onChange={event => {

              const building =
                campusBuildings.find(
                  item =>
                    item.id === event.target.value
                )

              if (building) {

                selectBuilding(building)

              } else {

                clearRoute()

                setDestination('')

                setSelectedBuilding(null)

              }

            }}
          >

            <option value="">
              Select destination
            </option>

            {campusBuildings.map(building => (

              <option
                key={building.id}
                value={building.id}
              >
                {building.name}
              </option>

            ))}

          </select>

        </div>

        <button
          className="directions-button"
          onClick={calculateRoute}
          disabled={loadingRoute || locating}
        >

          {loadingRoute
            ? 'Calculating walking route...'
            : 'Get Walking Directions →'}

        </button>

        <p className="navigation-privacy-note">

          Route calculations send your selected starting
          and destination coordinates to an external
          mapping service. Map tiles are also loaded
          from an external provider.

        </p>

        {error && (

          <div
            className="navigation-error"
            role="alert"
          >
            {error}
          </div>

        )}

      </div>

      {/* BUILDING SEARCH */}

      <input
        type="search"
        aria-label="Search buildings"
        className="campus-search"
        placeholder="Search for a building..."
        value={search}
        onChange={event =>
          setSearch(event.target.value)
        }
      />

      {/* CAMPUS FILTERS */}

      <div className="campus-filters">

        {[
          'All',
          'East Campus',
          'West Campus'
        ].map(option => (

          <button
            key={option}
            aria-pressed={campus === option}
            className={
              campus === option
                ? 'campus-filter selected'
                : 'campus-filter'
            }
            onClick={() => setCampus(option)}
          >
            {option}
          </button>

        ))}

      </div>

      {/* INTERACTIVE MAP */}

      <MapContainer
        center={
          initialBuilding?.coordinates ||
          campusCenter
        }
        zoom={initialBuilding ? 18 : 16}
        scrollWheelZoom={true}
        style={{
          height: '380px',
          width: '100%',
          borderRadius: '18px'
        }}
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* BUILDING MARKERS */}

        {campusBuildings
          .filter(building =>
            filteredBuildings.includes(building) ||
            building.id === destination ||
            building.id === startPoint
          )
          .map(building => (

            <Marker
              key={building.id}
              position={building.coordinates}
              icon={buildingIcon}
              eventHandlers={{
                click: () => selectBuilding(building)
              }}
            >

              <Popup>

                <strong>{building.name}</strong>

                <p>{building.campus}</p>

                <p>{building.description}</p>

                <button
                  className="popup-directions-button"
                  onClick={() =>
                    selectBuilding(building)
                  }
                >
                  Set as destination
                </button>

              </Popup>

            </Marker>

          ))}

        {/* SELECTED DESTINATION */}

        {selectedBuilding && (

          <CircleMarker
            center={selectedBuilding.coordinates}
            radius={15}
            interactive={false}
            pathOptions={{
              color: '#173b70',
              fillColor: '#2563eb',
              fillOpacity: 0.15,
              weight: 3
            }}
          />

        )}

        {/* STUDENT LOCATION */}

        {userLocation && (

          <>

            {locationAccuracy !== null && (

              <Circle
                center={userLocation}
                radius={locationAccuracy}
                pathOptions={{
                  color: '#2563eb',
                  fillColor: '#2563eb',
                  fillOpacity: 0.1,
                  weight: 1
                }}
              />

            )}

            <CircleMarker
              center={userLocation}
              radius={9}
              pathOptions={{
                color: '#ffffff',
                fillColor: '#2563eb',
                fillOpacity: 1,
                weight: 3
              }}
            >

              <Popup>
                <strong>
                  Your detected location
                </strong>
              </Popup>

            </CircleMarker>

          </>

        )}

        {/* MANUAL STARTING POINT */}

        {startingBuilding && (

          <CircleMarker
            center={startingBuilding.coordinates}
            radius={9}
            pathOptions={{
              color: '#ffffff',
              fillColor: '#16a34a',
              fillOpacity: 1,
              weight: 3
            }}
          >

            <Popup>

              <strong>Starting point</strong>

              <p>{startingBuilding.name}</p>

            </Popup>

          </CircleMarker>

        )}

        {/* WALKING ROUTE */}

        {route.length > 0 && (

          <>

            <Polyline
              positions={route}
              pathOptions={{
                color: '#ffffff',
                weight: 10,
                opacity: 1
              }}
            />

            <Polyline
              positions={route}
              pathOptions={{
                color: '#2563eb',
                weight: 6,
                opacity: 1,
                lineCap: 'round',
                lineJoin: 'round'
              }}
            />

          </>

        )}

        <MapFocus
          building={selectedBuilding}
          userLocation={userLocation}
          route={route}
        />

      </MapContainer>

      {/* MAP LEGEND */}

      <div className="map-legend">

        <span>

          <i className="legend-dot blue"></i>

          Your location

        </span>

        <span>

          <i className="legend-dot green"></i>

          Starting point

        </span>

        <span>

          <i className="legend-line"></i>

          Walking route

        </span>

      </div>

      {/* ROUTE SUMMARY */}

      {routeDetails && (

        <div className="route-summary">

          <span className="route-label">
            WALKING ROUTE
          </span>

          <h2>{routeDetails.destination}</h2>

          <div className="route-stats">

            <div>

              <strong>

                {Math.max(
                  1,
                  Math.round(
                    routeDetails.duration / 60
                  )
                )} min

              </strong>

              <span>Estimated walking time</span>

            </div>

            <div>

              <strong>

                {formatDistance(
                  routeDetails.distance
                )}

              </strong>

              <span>Total distance</span>

            </div>

          </div>

          <div className="route-advisory">

            Follow designated pedestrian paths and
            authorised campus entrances. Routes may
            not reflect locked gates or temporary
            campus restrictions.

            Building coordinates are approximate
            and may not represent actual entrances.

          </div>

          <button
            className="clear-route-button"
            onClick={clearRoute}
          >
            Clear Route
          </button>

        </div>

      )}

      {/* WALKING INSTRUCTIONS */}

      {directions.length > 0 && (

        <div className="walking-directions">

          <h2>Walking Directions</h2>

          {directions.map((step, index) => (

            <div
              className="direction-step"
              key={index}
            >

              <div className="direction-number">

                {index + 1}

              </div>

              <div>

                <strong>
                  {getInstruction(step)}
                </strong>

                {step.distance > 0 && (

                  <p>
                    {formatDistance(step.distance)}
                  </p>

                )}

              </div>

            </div>

          ))}

        </div>

      )}

      {/* BUILDING LIST */}

      <div className="campus-building-list">

        <h2>Explore Buildings</h2>

        {filteredBuildings.length === 0 && (

          <p>No buildings found.</p>

        )}

        {filteredBuildings.map(building => (

          <button
            key={building.id}
            className="campus-building-card"
            onClick={() =>
              selectBuilding(building)
            }
          >

            <div>

              <h3>{building.name}</h3>

              <p>

                {building.campus}
                {' · '}
                {building.category}

              </p>

            </div>

            <span>→</span>

          </button>

        ))}

      </div>

      <p className="campus-routing-credit">

        Walking routes provided by FOSSGIS / OSRM
        using OpenStreetMap data. Prototype navigation.

      </p>

    </div>

  )

}
