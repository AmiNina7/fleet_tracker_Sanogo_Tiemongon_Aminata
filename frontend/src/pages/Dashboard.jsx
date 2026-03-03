import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { getVehicles, createVehicle, deleteVehicle, addPosition, getHistory, getNearby, getClosest } from '../services/api'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const statusColors = { active:'#22c55e', en_route:'#3b82f6', stopped:'#f59e0b', inactive:'#ef4444' }
const statusLabels = { active:'Actif', en_route:' En route', stopped:' Arrêté', inactive:' Hors service' }

const createColoredIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="width:28px;height:28px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14]
})

const calculateDistance = (positions) => {
  let total = 0
  for (let i = 1; i < positions.length; i++) {
    const R = 6371
    const dLat = (positions[i].latitude - positions[i-1].latitude) * Math.PI / 180
    const dLon = (positions[i].longitude - positions[i-1].longitude) * Math.PI / 180
    const a = Math.sin(dLat/2)**2 + Math.cos(positions[i-1].latitude*Math.PI/180) * Math.cos(positions[i].latitude*Math.PI/180) * Math.sin(dLon/2)**2
    total += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  }
  return total.toFixed(2)
}

const downloadHistory = (vehicle, history) => {
  const lines = [
    `Historique du trajet - ${vehicle.name} (${vehicle.plate})`,
    `Conducteur: ${vehicle.driver_name || 'N/A'}`,
    `Type: ${vehicle.type || 'N/A'} | Couleur: ${vehicle.color || 'N/A'}`,
    `Distance totale: ${calculateDistance(history)} km`,
    `Nombre de points: ${history.length}`,
    '',
    'Point,Latitude,Longitude,Heure',
    ...history.map((p,i) => `${i+1},${p.latitude},${p.longitude},${new Date(p.recorded_at).toLocaleString('fr-FR')}`)
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `trajet_${vehicle.plate}.csv`
  a.click()
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState([])
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [history, setHistory] = useState([])
  const [name, setName] = useState('')
  const [plate, setPlate] = useState('')
  const [driverName, setDriverName] = useState('')
  const [type, setType] = useState('')
  const [color, setColor] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [searchLat, setSearchLat] = useState('')
  const [searchLng, setSearchLng] = useState('')
  const [radius, setRadius] = useState(1000)
  const [nearbyVehicles, setNearbyVehicles] = useState([])
  const [closestVehicle, setClosestVehicle] = useState(null)
  const [activeTab, setActiveTab] = useState('vehicles')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => { loadVehicles() }, [])

  const loadVehicles = async () => {
    const res = await getVehicles()
    setVehicles(res.data)
  }

  const handleAddVehicle = async () => {
    if (!name || !plate) return alert('Nom et plaque obligatoires !')
    await createVehicle({ name, plate, driver_name: driverName, type, color })
    setName(''); setPlate(''); setDriverName(''); setType(''); setColor('')
    loadVehicles()
  }

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Supprimer ce véhicule ?')) return
    await deleteVehicle(id)
    loadVehicles()
  }

  const handleAddPosition = async () => {
    if (!selectedVehicle || !lat || !lng) return alert('Sélectionne un véhicule !')
    await addPosition({ vehicle_id: selectedVehicle.id, latitude: parseFloat(lat), longitude: parseFloat(lng) })
    loadVehicles()
    alert('Position ajoutée ✅')
  }

  const handleGetHistory = async (vehicle) => {
    setSelectedVehicle(vehicle)
    const res = await getHistory(vehicle.id)
    setHistory(res.data)
    setActiveTab('position')
  }

  const filteredVehicles = filterStatus === 'all' ? vehicles : vehicles.filter(v => v.status === filterStatus)
  const vehiclesOnMap = vehicles.filter(v => v.latitude && v.longitude)
  const historyCoords = history.map(p => [p.latitude, p.longitude])

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div style={{display:'flex', alignItems:'center', gap:'12px'}}>
          <span style={{fontSize:'22px'}}> </span>
          <h1 style={s.headerTitle}>gestion de flotte</h1>
          <span style={s.badge}>{vehicles.length} véhicules</span>
        </div>
        <button style={s.logoutBtn} onClick={() => { localStorage.removeItem('user'); navigate('/login') }}>Déconnexion</button>
      </div>

      <div style={s.body}>
        <div style={s.sidebar}>
          <div style={s.tabs}>
            {[['vehicles','Véhicules'],['position','','Position'],['search','Recherche']].map(([tab,icon,label]) => (
              <button key={tab} style={{...s.tab, ...(activeTab===tab?s.activeTab:{})}} onClick={() => setActiveTab(tab)}>
                {icon} {label}
              </button>
            ))}
          </div>

          {activeTab === 'vehicles' && (
            <div style={s.tabContent}>
              <p style={s.sectionTitle}>➕ Ajouter un véhicule</p>
              <input style={s.input} placeholder="Nom du véhicule *" value={name} onChange={e => setName(e.target.value)} />
              <input style={s.input} placeholder="Plaque * (ex: AB-123-CD)" value={plate} onChange={e => setPlate(e.target.value)} />
              <input style={s.input} placeholder="Nom du conducteur" value={driverName} onChange={e => setDriverName(e.target.value)} />
              <select style={s.input} value={type} onChange={e => setType(e.target.value)}>
                <option value="">Type de véhicule</option>
                <option value="Berline">Berline</option>
                <option value="SUV">SUV</option>
                <option value="Camion">Camion</option>
                <option value="Utilitaire">Utilitaire</option>
                <option value="Moto">Moto</option>
              </select>
              <select style={s.input} value={color} onChange={e => setColor(e.target.value)}>
                <option value="">Couleur</option>
                <option value="Blanc">⬜ Blanc</option>
                <option value="Noir">⬛ Noir</option>
                <option value="Gris">🔲 Gris</option>
                <option value="Rouge">🟥 Rouge</option>
                <option value="Bleu">🟦 Bleu</option>
                <option value="Vert">🟩 Vert</option>
              </select>
              <button style={s.btn} onClick={handleAddVehicle}>Ajouter</button>

              <div style={{height:'1px', background:'#e2e8f0', margin:'12px 0'}} />

              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px'}}>
                <p style={{...s.sectionTitle, margin:0}}>📋 Liste ({filteredVehicles.length})</p>
                <select style={{...s.input, width:'auto', margin:0, padding:'6px 8px', fontSize:'12px'}} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="all">Tous</option>
                  <option value="active">Actif</option>
                  <option value="en_route"> En route</option>
                  <option value="stopped"> Arrêté</option>
                  <option value="inactive"> Hors service</option>
                </select>
              </div>

              {filteredVehicles.map(v => (
                <div key={v.id} style={s.vehicleCard}>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:'700', fontSize:'14px', color:'#1e293b'}}>{v.name}</div>
                    <div style={{fontSize:'12px', color:'#64748b'}}>🪪 {v.plate}</div>
                    {v.driver_name && <div style={{fontSize:'12px', color:'#64748b'}}>👤 {v.driver_name}</div>}
                    {v.type && <div style={{fontSize:'11px', color:'#94a3b8'}}>{v.type} {v.color ? `• ${v.color}` : ''}</div>}
                    <div style={{fontSize:'11px', color: statusColors[v.status] || '#22c55e', fontWeight:'600'}}>
                      {statusLabels[v.status] || ' Actif'}
                    </div>
                    {v.last_seen && <div style={{fontSize:'10px', color:'#94a3b8'}}> {new Date(v.last_seen).toLocaleString('fr-FR')}</div>}
                  </div>
                  <div style={{display:'flex', flexDirection:'column', gap:'4px'}}>
                    <button style={s.smallBtn} onClick={() => handleGetHistory(v)}>Trajet</button>
                    <button style={{...s.smallBtn, background:'#ef4444'}} onClick={() => handleDeleteVehicle(v.id)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'position' && (
            <div style={s.tabContent}>
              <p style={s.sectionTitle}> Ajouter une position GPS</p>
              <select style={s.input} onChange={e => setSelectedVehicle(vehicles.find(v => v.id === parseInt(e.target.value)))}>
                <option value="">Sélectionne un véhicule</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name} — {v.plate}</option>)}
              </select>
              <input style={s.input} placeholder="Latitude (ex: 48.8566)" value={lat} onChange={e => setLat(e.target.value)} />
              <input style={s.input} placeholder="Longitude (ex: 2.3522)" value={lng} onChange={e => setLng(e.target.value)} />
              <button style={s.btn} onClick={handleAddPosition}>Enregistrer</button>

              <div style={{height:'1px', background:'#e2e8f0', margin:'12px 0'}} />

              <p style={s.sectionTitle}>🔄 Changer le statut</p>
              <select style={s.input} onChange={e => setSelectedVehicle(vehicles.find(v => v.id === parseInt(e.target.value)))}>
                <option value="">Sélectionne un véhicule</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
              <select style={s.input} id="newStatus">
                <option value="active"> Actif</option>
                <option value="en_route"> En route</option>
                <option value="stopped">Arrêté</option>
                <option value="inactive"> Hors service</option>
              </select>
              <button style={{...s.btn, background:'#6366f1'}} onClick={async () => {
                if (!selectedVehicle) return alert('Sélectionne un véhicule !')
                const status = document.getElementById('newStatus').value
                await fetch(`http://localhost:3000/api/vehicles/${selectedVehicle.id}`, {
                  method:'PUT', headers:{'Content-Type':'application/json'},
                  body: JSON.stringify({name:selectedVehicle.name, plate:selectedVehicle.plate, status})
                })
                loadVehicles()
                alert('Statut mis à jour ')
              }}>Mettre à jour</button>

              {history.length > 0 && selectedVehicle && (
                <>
                  <div style={{height:'1px', background:'#e2e8f0', margin:'12px 0'}} />
                  <div style={{background:'#f0fdf4', padding:'12px', borderRadius:'10px', marginBottom:'8px'}}>
                    <p style={{...s.sectionTitle, color:'#16a34a', margin:'0 0 6px'}}>📊 {selectedVehicle.name}</p>
                    <p style={{fontSize:'13px', margin:'0 0 2px'}}>📍 {history.length} points GPS</p>
                    <p style={{fontSize:'13px', margin:0}}> {calculateDistance(history)} km parcourus</p>
                  </div>
                  <button style={{...s.btn, background:'#16a34a'}} onClick={() => downloadHistory(selectedVehicle, history)}>
                    ⬇️ Télécharger historique CSV
                  </button>
                </>
              )}
            </div>
          )}

          {activeTab === 'search' && (
            <div style={s.tabContent}>
              <p style={s.sectionTitle}>🔍 Recherche géographique</p>
              <input style={s.input} placeholder="Latitude" value={searchLat} onChange={e => setSearchLat(e.target.value)} />
              <input style={s.input} placeholder="Longitude" value={searchLng} onChange={e => setSearchLng(e.target.value)} />
              <input style={s.input} placeholder="Rayon (mètres)" value={radius} onChange={e => setRadius(e.target.value)} />
              <button style={s.btn} onClick={async () => { const res = await getNearby(searchLat, searchLng, radius); setNearbyVehicles(res.data) }}>
                Véhicules dans le rayon
              </button>
              <button style={{...s.btn, background:'#0d9488', marginTop:'8px'}} onClick={async () => { const res = await getClosest(searchLat, searchLng); setClosestVehicle(res.data) }}>
                Véhicule le plus proche
              </button>

              {nearbyVehicles.length > 0 && (
                <>
                  <div style={{height:'1px', background:'#e2e8f0', margin:'12px 0'}} />
                  <p style={s.sectionTitle}>Résultats ({nearbyVehicles.length})</p>
                  {nearbyVehicles.map(v => (
                    <div key={v.id} style={s.vehicleCard}>
                      <div>
                        <div style={{fontWeight:'700', fontSize:'14px'}}>{v.name}</div>
                        <div style={{fontSize:'12px', color:'#64748b'}}>{v.plate}</div>
                      </div>
                      <span style={{fontSize:'13px', color:'#3b82f6', fontWeight:'700'}}>{Math.round(v.distance)}m</span>
                    </div>
                  ))}
                </>
              )}

              {closestVehicle && (
                <div style={{background:'#f0fdf4', padding:'14px', borderRadius:'12px', marginTop:'12px'}}>
                  <p style={{...s.sectionTitle, color:'#16a34a', margin:'0 0 6px'}}> Plus proche</p>
                  <div style={{fontWeight:'700'}}>{closestVehicle.name}</div>
                  <div style={{fontSize:'12px', color:'#64748b'}}>{closestVehicle.plate}</div>
                  <div style={{fontSize:'13px', color:'#16a34a', fontWeight:'700', marginTop:'4px'}}> {Math.round(closestVehicle.distance)}m</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{flex:1}}>
          <MapContainer center={[48.8566, 2.3522]} zoom={13} style={{height:'100%', width:'100%'}}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {vehiclesOnMap.map(v => (
              <Marker key={v.id} position={[v.latitude, v.longitude]} icon={createColoredIcon(statusColors[v.status] || '#22c55e')}>
                <Popup>
                  <div style={{fontFamily:'Segoe UI,sans-serif', minWidth:'160px'}}>
                    <strong>{v.name}</strong><br/>
                    <span style={{color:'#666', fontSize:'13px'}}>🪪 {v.plate}</span><br/>
                    {v.driver_name && <span style={{fontSize:'12px'}}> {v.driver_name}<br/></span>}
                    {v.type && <span style={{fontSize:'12px'}}>{v.type} • {v.color}<br/></span>}
                    <span style={{fontSize:'12px'}}>{statusLabels[v.status] || ' Actif'}</span>
                  </div>
                </Popup>
              </Marker>
            ))}
            {history.length > 0 && <Polyline positions={historyCoords} color="#3b82f6" weight={4} />}
            {history.map((p,i) => (
              <Marker key={`h-${i}`} position={[p.latitude, p.longitude]}>
                <Popup>{selectedVehicle?.name} — Point {i+1}<br/>{new Date(p.recorded_at).toLocaleString('fr-FR')}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  )
}

const s = {
  container: {display:'flex', flexDirection:'column', height:'100vh', fontFamily:"'Segoe UI',sans-serif"},
  header: {background:'#1e293b', color:'white', padding:'12px 20px', display:'flex', justifyContent:'space-between', alignItems:'center'},
  headerTitle: {margin:0, fontSize:'20px', fontWeight:'800'},
  badge: {background:'rgba(255,255,255,0.15)', padding:'4px 10px', borderRadius:'20px', fontSize:'12px'},
  logoutBtn: {background:'#ef4444', color:'white', border:'none', padding:'8px 16px', borderRadius:'8px', cursor:'pointer', fontWeight:'600'},
  body: {display:'flex', flex:1, overflow:'hidden'},
  sidebar: {width:'320px', background:'#f8fafc', borderRight:'1px solid #e2e8f0', overflowY:'auto'},
  tabs: {display:'flex', borderBottom:'1px solid #e2e8f0', background:'white'},
  tab: {flex:1, padding:'10px 4px', border:'none', background:'transparent', cursor:'pointer', fontSize:'11px', color:'#64748b', fontWeight:'600'},
  activeTab: {borderBottom:'2px solid #3b82f6', color:'#3b82f6'},
  tabContent: {padding:'16px', display:'flex', flexDirection:'column', gap:'6px'},
  sectionTitle: {fontSize:'13px', fontWeight:'700', color:'#374151', margin:'0 0 8px'},
  input: {width:'100%', padding:'10px 12px', borderRadius:'8px', border:'1.5px solid #e2e8f0', fontSize:'14px', boxSizing:'border-box', background:'white', outline:'none'},
  btn: {width:'100%', padding:'11px', background:'#3b82f6', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontSize:'14px', fontWeight:'700'},
  vehicleCard: {background:'white', padding:'12px', borderRadius:'10px', border:'1px solid #e2e8f0', display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'6px'},
  smallBtn: {padding:'6px 10px', background:'#3b82f6', color:'white', border:'none', borderRadius:'6px', cursor:'pointer', fontSize:'12px', fontWeight:'600', whiteSpace:'nowrap'}
}