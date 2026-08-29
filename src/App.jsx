import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase'; // Panggil database lu
import Scanner from './Scanner';

function App() {
  
  // Ini fungsi sakti buat generate 100 data otomatis
  const handleBulkCreate = async () => {
    alert("Proses jalan, tungguin muncul notif sukses ya...");
    for (let i = 2; i <= 100; i++) {
      // Bikin format angka jadi 002, 003, dst
      const id = `QRC-${String(i).padStart(3, '0')}`; 
      
      // Tembak ke database
      await setDoc(doc(db, "qr_cards", id), {
        place_id: "",
        status: "empty"
      });
      console.log(`${id} beres dicetak.`);
    }
    alert("MANTAP! 99 Data tambahan berhasil masuk ke Firebase!");
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <div style={{ textAlign: 'center', marginTop: '20vh' }}>
            <h2>Platform QR Card by Eunoia Sapa Tech</h2>
            {/* Tombol sementara buat bulk insert */}
            <button 
              onClick={handleBulkCreate} 
              style={{ padding: '10px 20px', cursor: 'pointer', marginTop: '20px' }}>
              Generate 100 Data QR Kosong
            </button>
          </div>
        } />
        <Route path="/scan/:qrId" element={<Scanner />} />
      </Routes>
    </Router>
  );
}

export default App;