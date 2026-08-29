import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import Scanner from './Scanner';

function AdminDashboard() {
  const [qrList, setQrList] = useState([]);
  const [qrId, setQrId] = useState('');
  const [placeId, setPlaceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Tarik data QR yang udah ada di Firebase pas halaman dibuka
  const fetchQrList = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "qr_cards"));
      const qrs = [];
      querySnapshot.forEach((doc) => {
        qrs.push(doc.id);
      });
      
      // Urutkan dari QRC-001 ke bawah
      qrs.sort();
      setQrList(qrs);
      // Set dropdown awal ke item pertama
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

  const handleActivate = async (e) => {
    e.preventDefault();
    if (!placeId.trim()) {
      alert("Place ID nggak boleh kosong, bro!");
      return;
    }
    setLoading(true);
    setMessage('');
    
    try {
      // Tembak update ke database Firestore
      const docRef = doc(db, "qr_cards", qrId);
      await updateDoc(docRef, {
        place_id: placeId.trim(),
        status: "active"
      });
      
      setMessage(`SUKSES! ${qrId} berhasil dihubungkan ke kafe klien.`);
      setPlaceId('');
    } catch (error) {
      setMessage(`Gagal update: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '40px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>Eunoia Admin Dashboard</h2>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
        Pilih nomor seri kartu fisik, tempel Place ID Google Maps klien, lalu aktifkan.
      </p>
      
      {message && (
        <div style={{ marginBottom: '20px', padding: '10px', background: '#e6ffe6', border: '1px solid #00cc00', borderRadius: '4px' }}>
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
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Google Place ID:</label>
            <input 
              type="text" 
              placeholder="Contoh: ChIJJAZ9WwkDai4R-aNSEqK3SyM" 
              value={placeId}
              onChange={(e) => setPlaceId(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
            {/* Catatan / Panduan Place ID */}
            <div style={{ fontSize: '12px', color: '#666', marginTop: '6px', lineHeight: '1.4' }}>
              Copas link ini untuk mendapatkan Place ID:{' '}
              <a 
                href="https://developers.google.com/maps/documentation/places/web-service/place-id?hl=id" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ color: '#0066cc', wordBreak: 'break-all' }}
              >
                https://developers.google.com/maps/documentation/places/web-service/place-id?hl=id
              </a>
            </div>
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