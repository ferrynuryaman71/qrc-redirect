import { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import Scanner from './Scanner';

function AdminDashboard() {
  const [qrList, setQrList] = useState([]);
  const [qrId, setQrId] = useState('');
  const [placeId, setPlaceId] = useState('');
  const [placeName, setPlaceName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const inputRef = useRef(null);

  // 1. Tarik data QR dari Firebase
  const fetchQrList = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "qr_cards"));
      const qrs = [];
      querySnapshot.forEach((doc) => {
        qrs.push(doc.id);
      });
      qrs.sort();
      setQrList(qrs);
      if (qrs.length > 0) {
        setQrId(qrs[0]);
      }
    } catch (error) {
      console.error("Gagal narik data:", error);
    }
  };

  useEffect(() => {
    fetchQrList();
  }, []);

  // 2. Inisialisasi Google Places Autocomplete ke input teks
  useEffect(() => {
    if (window.google && inputRef.current) {
      const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
        fields: ["place_id", "name", "formatted_address"],
        componentRestrictions: { country: "id" }, // Batasi pencarian di Indonesia
      });

      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        if (place.place_id) {
          setPlaceId(place.place_id);
          setPlaceName(place.name || place.formatted_address);
        }
      });
    }
  }, []);

  // 3. Eksekusi Aktivasi ke Firebase
  const handleActivate = async (e) => {
    e.preventDefault();
    if (!placeId.trim()) {
      alert("Pilih lokasi kafe dari dropdown pencarian, bro!");
      return;
    }
    setLoading(true);
    setMessage('');
    
    try {
      const docRef = doc(db, "qr_cards", qrId);
      await updateDoc(docRef, {
        place_id: placeId.trim(),
        status: "active"
      });
      
      setMessage(`SUKSES! ${qrId} berhasil dihubungkan ke lokasi: ${placeName}`);
      setPlaceId('');
      setPlaceName('');
      if (inputRef.current) inputRef.current.value = '';
    } catch (error) {
      setMessage(`Gagal update: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>Eunoia Admin Dashboard</h2>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
        Pilih nomor kartu, ketik nama kafe klien di kolom pencarian, lalu aktifkan.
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

          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Cari Nama Kafe / Lokasi:</label>
            <input 
              ref={inputRef}
              type="text" 
              placeholder="Ketik nama kafe (cth: Kopi Kenangan)..." 
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
            {placeId && (
              <span style={{ fontSize: '11px', color: '#008000', marginTop: '3px', display: 'block' }}>
                ✓ Place ID Terdeteksi: {placeId}
              </span>
            )}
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