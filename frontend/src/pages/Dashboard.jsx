import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { getVehicles, createVehicle, deleteVehicle, addPosition, getHistory, getNearby, getClosest } from '../services/api'

// Fix icône Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function Dashboard() {
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState([])
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [history, setHistory] = useState([])
  const [name, setName] = useState('')
  const [plate, setPlate] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [searchLat, setSearchLat] = useState('')
  const [searchLng, setSearchLng] = useState('')
  const [radius, setRadius] = useState(1000)
  const [nearbyVehicles, setNearbyVehicles] = useState([])
  const [closestVehicle, setClosestVehicle] = useState(null)
  const [activeTab, setActiveTab] = useState('vehicles')

  useEffect(() => {
    loadVehicles()
  }, [])

  const loadVehicles = async () => {
    const res = await getVehicles()
    setVehicles(res.data)
  }

  const handleAddVehicle = async () => {
    if (!name || !plate) return alert('Remplis tous les champs !')
    await createVehicle({ name, plate })
    setName('')
    setPlate('')
    loadVehicles()
  }

  const handleDeleteVehicle = async (id) => {
    await deleteVehicle(id)
    loadVehicles()
  }

  const handleAddPosition = async () => {
    if (!selectedVehicle || !lat || !lng) return alert('Sélectionne un véhicule et entre des coordonnées !')
    await addPosition({ vehicle_id: selectedVehicle.id, latitude: parseFloat(lat), longitude: parseFloat(lng) })
    alert('Position ajoutée avec succès !')
  }

  const handleGetHistory = async (vehicle) => {
    setSelectedVehicle(vehicle)
    const res = await getHistory(vehicle.id)
    setHistory(res.data)
  }

  const handleGetNearby = async () => {
    const res = await getNearby(searchLat, searchLng, radius)
    setNearbyVehicles(res.data)
  }

  const handleGetClosest = async () => {
    const res = await getClosest(searchLat, searchLng)
    setClosestVehicle(res.data)
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  const historyCoords = history.map(p => [p.latitude, p.longitude])

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>Fleet Tracker</h1>
        <button style={styles.logoutBtn} onClick={handleLogout}>Déconnexion</button>
      </div>

      <div style={styles.body}>
        {/* Sidebar */}
        <div style={styles.sidebar}>
          {/* Tabs */}
          <div style={styles.tabs}>
            {['vehicles', 'position', 'search'].map(tab => (
              <button
                key={tab}
                style={{ ...styles.tab, ...(activeTab === tab ? styles.activeTab : {}) }}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'vehicles' ? 'Véhicules' : tab === 'position' ? ' Position' : '🔍 Recherche'}
              </button>
            ))}
          </div>

          {/* Tab Véhicules */}
          {activeTab === 'vehicles' && (
            <div style={styles.tabContent}>
              <h3>Ajouter un véhicule</h3>
              <input style={styles.input} placeholder="Nom" value={name} onChange={e => setName(e.target.value)} />
              <input style={styles.input} placeholder="Plaque" value={plate} onChange={e => setPlate(e.target.value)} />
              <button style={styles.btn} onClick={handleAddVehicle}>Ajouter</button>

              <h3>Liste des véhicules</h3>
              {vehicles.map(v => (
                <div key={v.id} style={styles.vehicleCard}>
                  <div>
                    <strong>{v.name}</strong>
                    <p style={styles.plate}>{v.plate}</p>
                  </div>
                  <div style={styles.vehicleActions}>
                    <button style={styles.smallBtn} onClick={() => handleGetHistory(v)}>Trajet</button>
                    <button style={{ ...styles.smallBtn, backgroundColor: '#e63946' }} onClick={() => handleDeleteVehicle(v.id)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab Position */}
          {activeTab === 'position' && (
            <div style={styles.tabContent}>
              <h3>Ajouter une position GPS</h3>
              <select style={styles.input} onChange={e => setSelectedVehicle(vehicles.find(v => v.id === parseInt(e.target.value)))}>
                <option value="">Sélectionne un véhicule</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
              <input style={styles.input} placeholder="Latitude (ex: 48.8566)" value={lat} onChange={e => setLat(e.target.value)} />
              <input style={styles.input} placeholder="Longitude (ex: 2.3522)" value={lng} onChange={e => setLng(e.target.value)} />
              <button style={styles.btn} onClick={handleAddPosition}>Enregistrer</button>
            </div>
          )}

          {/* Tab Recherche */}
          {activeTab === 'search' && (
            <div style={styles.tabContent}>
              <h3>Recherche géographique</h3>
              <input style={styles.input} placeholder="Latitude" value={searchLat} onChange={e => setSearchLat(e.target.value)} />
              <input style={styles.input} placeholder="Longitude" value={searchLng} onChange={e => setSearchLng(e.target.value)} />
              <input style={styles.input} placeholder="Rayon (mètres)" value={radius} onChange={e => setRadius(e.target.value)} />
              <button style={styles.btn} onClick={handleGetNearby}>Véhicules dans le rayon</button>
              <button style={{ ...styles.btn, backgroundColor: '#2ec4b6' }} onClick={handleGetClosest}>Plus proche</button>

              {nearbyVehicles.length > 0 && (
                <div>
                  <h4>Résultats :</h4>
                  {nearbyVehicles.map(v => (
                    <div key={v.id} style={styles.vehicleCard}>
                      <strong>{v.name}</strong>
                      <p style={styles.plate}>{Math.round(v.distance)}m</p>
                    </div>
                  ))}
                </div>
              )}

              {closestVehicle && (
                <div style={styles.vehicleCard}>
                  <strong>Plus proche : {closestVehicle.name}</strong>
                  <p style={styles.plate}>{Math.round(closestVehicle.distance)}m</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Carte */}
        <div style={styles.mapContainer}>
          <MapContainer center={[48.8566, 2.3522]} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {history.length > 0 && <Polyline positions={historyCoords} color="blue" />}
            {history.map((p, i) => (
              <Marker key={i} position={[p.latitude, p.longitude]}>
                <Popup>{selectedVehicle?.name} - {new Date(p.recorded_at).toLocaleString()}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'Arial, sans-serif' },
  header: { backgroundColor: '#1a1a2e', color: 'white', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { margin: 0, fontSize: '22px' },
  logoutBtn: { backgroundColor: '#e63946', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  sidebar: { width: '320px', backgroundColor: '#f8f9fa', borderRight: '1px solid #ddd', overflowY: 'auto' },
  tabs: { display: 'flex', borderBottom: '1px solid #ddd' },
  tab: { flex: 1, padding: '10px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '12px' },
  activeTab: { backgroundColor: 'white', borderBottom: '2px solid #4361ee', color: '#4361ee', fontWeight: 'bold' },
  tabContent: { padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px' },
  btn: { padding: '10px', backgroundColor: '#4361ee', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
  vehicleCard: { backgroundColor: 'white', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  vehicleActions: { display: 'flex', gap: '5px' },
  smallBtn: { padding: '5px 8px', backgroundColor: '#4361ee', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' },
  plate: { margin: 0, color: '#666', fontSize: '12px' },
  mapContainer: { flex: 1 }
}

export default Dashboard