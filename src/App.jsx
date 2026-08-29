import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import Scanner from './Scanner';

function AdminDashboard() {
  const [qrList, setQrList] = useState([]);
  const [qrId, setQrId] = useState('');
  
  const [mapUrl, setMapUrl] = useState('');
  const [placeName, setPlaceName] = useState('');
  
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

  // Eksekusi Simpan ke Firebase
  const handleActivate = async (e) => {
    e.preventDefault();
    
    if (!mapUrl.trim()) {
      alert("Masukkan link Google Maps nya dulu, bro!");
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const docRef = doc(db, "qr_cards", qrId);
      await updateDoc(docRef, {
        place_id: mapUrl.trim(),
        place_name: placeName.trim() || "Lokasi Klien",
        status: "active"
      });
      
      setMessage(`SUKSES! ${qrId} berhasil dihubungkan.`);
      setMapUrl('');
      setPlaceName('');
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
        Paste link Google Maps dari HP dan tentukan nama tempatnya.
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
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Nama Tempat / Klien:</label>
            <input 
              type="text" 
              placeholder="Cth: PT Mekar Saluyu Grup" 
              value={placeName}
              onChange={(e) => setPlaceName(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Paste Link Google Maps:</label>
            <input 
              type="text" 
              placeholder="Cth: https://maps.app.goo.gl/..." 
              value={mapUrl}
              onChange={(e) => setMapUrl(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
            {mapUrl && (
              <span style={{ fontSize: '11px', color: '#008000', marginTop: '3px', display: 'block' }}>
                ✓ Link Google Maps siap dipasang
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