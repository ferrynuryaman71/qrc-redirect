import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

const Scanner = () => {
  const { qrId } = useParams();
  const [message, setMessage] = useState("Memeriksa kartu...");

  useEffect(() => {
    const checkQRCode = async () => {
      try {
        // Cari ID kartu di collection qr_cards
        const docRef = doc(db, "qr_cards", qrId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          
          // Kalau statusnya active dan place_id-nya ada, sikat redirect!
          if (data.status === 'active' && data.place_id) {
            setMessage("Mengalihkan ke Google Maps...");
            window.location.replace(`https://search.google.com/local/writereview?placeid=${data.place_id}`);
          } else {
            setMessage("Kartu ini belum diaktifkan.");
          }
        } else {
          setMessage("QR Code tidak valid atau tidak ditemukan.");
        }
      } catch (error) {
        console.error("Error database:", error);
        setMessage("Terjadi kesalahan sistem.");
      }
    };

    checkQRCode();
  }, [qrId]);

  return (
    <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'sans-serif' }}>
      <h2>{message}</h2>
    </div>
  );
};

export default Scanner;