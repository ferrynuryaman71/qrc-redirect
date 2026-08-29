import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import Scanner from './Scanner';

// Komponen Halaman Admin Sederhana
function AdminDashboard() {
  const [qrId, setQrId] = useState('QRC-002');
  const [placeId, setPlaceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleActivate = async (e) => {
    e.preventDefault();
    if (!placeId.trim()) {
      alert("Place ID tidak boleh kosong, bro!");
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

      setMessage(`SUKSES! ${qrId} berhasil dihubungkan ke Place ID tersebut.`);
      setPlaceId('');
    } catch (error) {
      console.error("Gagal update:", error);
      setMessage(`Gagal: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '40px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>Eunoia Admin Dashboard</h2>
      <p style={{ color: '#666', fontSize: '14px' }}>Aktifkan kartu QR fisik langsung dari sini.</p>
      
      <form onSubmit={handleActivate} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Pilih Nomor QR:</label>
          <select 
            value={qrId} 
            onChange={(e) => setQrId(e.target.value)}
            style={{ width: '100%', padding: '10px', fontSize: '16px' }}
          >
            {/* Generate opsi QRC-001 sampai QRC-100 secara otomatis */}
            {Array.from({ length: 100 }, (_, i) => {
              const code = `QRC-${String(i + 1).padStart(3, '0')}`;
              return <option key={code} value={code}>{code}</option>;
            })}
          </select>
        </div>

        <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Google Place ID:</label>
            <input 
              type="text" 
              placeholder="Contoh: ChIJJAZ9WwkDai4R-aNSEqK3SyM" 
              value={placeId}
              onChange={(e) => setPlaceId(e.target.value)}
              style={{ width: '100%', padding: '10px', fontSize: '14px', boxSizing: 'border-box' }}
            />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{ padding: '12px', background: '#000', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' }}
        >
          {loading ? "Sedang Mengaktifkan..." : "Aktifkan Kartu QR"}
        </button>
      </form>

      {message && <p style={{ marginTop: '20px', padding: '10px', background: '#f0f0f0', borderRadius: '4px' }}>{message}</p>}
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Halaman Utama / Admin (Ini yang tadi typo) */}
        <Route path="/" element={<AdminDashboard />} /> 
        
        {/* Halaman Publik untuk Scanner Redirect */}
        <Route path="/scan/:qrId" element={<Scanner />} />
      </Routes>
    </Router>
  );
}

export default App;