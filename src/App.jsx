import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import Scanner from './Scanner';

function AdminDashboard() {
  const [qrList, setQrList] = useState([]);
  const [qrId, setQrId] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  
  // Tambahan state untuk input link manual
  const [manualMapUrl, setManualMapUrl] = useState('');
  const [selectedPlaceId, setSelectedPlaceId] = useState('');
  const [selectedName, setSelectedName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchQrList = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "qr_cards"));
      const qrs = [];
      querySnapshot.forEach((doc) => {
        qrs.push(doc.id);
      });
      qrs.sort();
      setQrList(qrs);
      if (qrs.length > 0) setQrId(qrs[0]);
    } catch (error) {
      console.error("Gagal narik data:", error);
    }
  };

  useEffect(() => {
    fetchQrList();
  }, []);

  // Pencarian OpenStreetMap
  useEffect(() => {
    if (searchQuery.length < 3 || manualMapUrl) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=id&limit=5`);
        const data = await response.json();
        setSuggestions(data);
      } catch (error) {
        console.error("Gagal cari lokasi:", error);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, manualMapUrl]);

  const handleSelectLocation = (item) => {
    setSelectedName(item.display_name);
    setSearchQuery(item.display_name);
    setSelectedPlaceId(`osm-${item.place_id}`);
    setSuggestions([]);
    setManualMapUrl('');
  };

  // Eksekusi Simpan ke Firebase
  const handleActivate = async (e) => {
    e.preventDefault();
    
    let finalPlaceId = selectedPlaceId;
    let finalName = selectedName;

    // Kalau user pakai input manual link Google Maps
    if (manualMapUrl.trim()) {
      finalPlaceId = manualMapUrl.trim();
      finalName = "Custom Google Maps Link";
    }

    if (!finalPlaceId) {
      alert("Pilih lokasi dari pencarian atau masukkan link Google Maps manual, bro!");
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const docRef = doc(db, "qr_cards", qrId);
      await updateDoc(docRef, {
        place_id: finalPlaceId,
        place_name: finalName,
        status: "active"
      });
      
      setMessage(`SUKSES! ${qrId} berhasil diaktifkan.`);
      setSearchQuery('');
      setManualMapUrl('');
      setSelectedPlaceId('');
      setSelectedName('');
    } catch (error) {
      setMessage(`Gagal update: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto', padding: '20px', fontFamily: 'sans-serif', position: 'relative' }}>
      <h2>Eunoia Admin Dashboard</h2>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
        Aktifkan kartu QR fisik dengan pencarian lokasi atau paste link Google Maps.
      </p>
      
      {message && (
        <div style={{ marginBottom: '20px', padding: '10px', background: '#e6ffe6', border: '1px solid #00cc00', borderRadius: '4px', fontSize: '14px' }}>
          {message}
        </div>
      )}

      <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', background: '#fafafa' }}>
        <form onSubmit={handleActivate} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Pilih Nomor QR:</label>
            <select 
              value={qrId} 
              onChange={(e) => setQrId(e.target.value)} 
              style={{ width: '100%', padding: '10px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px' }}
            >
              {qrList.map(code => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>1. Cari Nama Lokasi (Otomatis):</label>
            <input 
              type="text" 
              placeholder="Cth: Kopi Kenangan..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedPlaceId('');
              }}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
            
            {suggestions.length > 0 && (
              <ul style={{ 
                position: 'absolute', top: '75px', left: 0, right: 0, 
                background: '#fff', border: '1px solid #ccc', borderRadius: '4px', 
                listStyle: 'none', padding: 0, margin: 0, zIndex: 10,
                maxHeight: '200px', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
              }}>
                {suggestions.map((item) => (
                  <li 
                    key={item.place_id}
                    onClick={() => handleSelectLocation(item)}
                    style={{ padding: '10px', fontSize: '13px', borderBottom: '1px solid #eee', cursor: 'pointer' }}
                    onMouseEnter={(e) => e.target.style.background = '#f0f0f0'}
                    onMouseLeave={(e) => e.target.style.background = '#fff'}
                  >
                    📍 {item.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ textAlign: 'center', fontWeight: 'bold', color: '#888', fontSize: '12px' }}>
            --- ATAU ---
          </div>

          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>2. Paste Link Google Maps (Manual):</label>
            <input 
              type="text" 
              placeholder="Cth: https://maps.app.goo.gl/..." 
              value={manualMapUrl}
              onChange={(e) => {
                setManualMapUrl(e.target.value);
                if (e.target.value) {
                  setSelectedPlaceId(e.target.value);
                  setSearchQuery('');
                  setSuggestions([]);
                } else {
                  setSelectedPlaceId('');
                }
              }}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
            <span style={{ fontSize: '11px', color: '#666', marginTop: '3px', display: 'block' }}>
              *Ambil link dari tombol "Bagikan" di Google Maps.
            </span>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            style={{ padding: '12px', background: '#000', color: '#fff', cursor: 'pointer', border: 'none', borderRadius: '4px', fontWeight: 'bold', marginTop: '10px' }}
          >
            {loading ? "Menyimpan Data..." : "Aktifkan Kartu"}
          </button>
        </form>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/scan/:qrId" element={<Scanner />} />
      </Routes>
    </Router>
  );
}

export default App;