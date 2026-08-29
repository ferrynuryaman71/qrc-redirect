import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import Scanner from './Scanner';

function AdminDashboard() {
  const [qrList, setQrList] = useState([]);
  const [qrId, setQrId] = useState('');
  
  const [mapUrl, setMapUrl] = useState('');
  const [extractedName, setExtractedName] = useState('');
  const [loadingExtract, setLoadingExtract] = useState(false);
  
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

  // Fungsi Pintar: Bedah Link Pendek Google Maps Otomatis
  const handleUrlChange = async (e) => {
    const url = e.target.value.trim();
    setMapUrl(url);
    setExtractedName('');

    if (!url) return;

    // Jika user paste link pendek khas Google Maps (maps.app.goo.gl)
    if (url.includes('maps.app.goo.gl') || url.includes('goo.gl')) {
      setLoadingExtract(true);
      try {
        // Kita gunakan proxy/api gratis untuk membongkar link redirect pendek
        const response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`);
        const htmlText = await response.text();
        
        // Cari meta property atau pola judul halaman di hasil redirect
        const matchTitle = htmlText.match(/<title>(.*?)<\/title>/);
        if (matchTitle && matchTitle[1]) {
          // Biasanya title berformat "Nama Tempat - Google Maps"
          let rawTitle = matchTitle[1].replace(' - Google Maps', '').trim();
          if (rawTitle && !rawTitle.toLowerCase().includes('google maps')) {
            setExtractedName(rawTitle);
          }
        }
      } catch (err) {
        console.error("Gagal unwrap link pendek:", err);
      } finally {
        setLoadingExtract(false);
      }
    } 
    // Jika user kebetulan paste link panjang yang ada kata /place/
    else if (url.includes('/maps/place/')) {
      try {
        const parts = url.split('/maps/place/');
        if (parts.length > 1) {
          let placePart = parts[1].split('/')[0];
          let decodedName = decodeURIComponent(placePart.replace(/\+/g, ' '));
          setExtractedName(decodedName);
        }
      } catch (err) {
        console.error("Gagal ekstrak link panjang:", err);
      }
    }
  };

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
        place_name: extractedName || "Lokasi Klien",
        status: "active"
      });
      
      setMessage(`SUKSES! ${qrId} terhubung ke: ${extractedName || "Lokasi Klien"}`);
      setMapUrl('');
      setExtractedName('');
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
        Paste link pendek Google Maps dari HP, nama tempat bakal ditarik otomatis!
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
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Paste Link Google Maps:</label>
            <input 
              type="text" 
              placeholder="Cth: https://maps.app.goo.gl/..." 
              value={mapUrl}
              onChange={handleUrlChange}
              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
            
            {/* Indikator Loading / Hasil Ekstraksi Otomatis */}
            {loadingExtract && (
              <span style={{ fontSize: '11px', color: '#0066cc', marginTop: '3px', display: 'block' }}>
                ⏳ Sedang mendeteksi nama lokasi dari link...
              </span>
            )}

            {extractedName && (
              <div style={{ marginTop: '6px', padding: '8px', background: '#eef9ff', border: '1px solid #bce8f1', borderRadius: '4px', fontSize: '12px', color: '#31708f' }}>
                📍 <b>Nama Terdeteksi Otomatis:</b> {extractedName}
              </div>
            )}
          </div>

          <button 
            type="submit" 
            disabled={loading || loadingExtract} 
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