import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

const Scanner = () => {
  const { qrId } = useParams();
  
  // State untuk nyimpan data dari database
  const [placeId, setPlaceId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State untuk fitur UI "Tap-to-Review"
  const [selectedTags, setSelectedTags] = useState([]);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Daftar opsi yang bisa di-tap oleh user (bisa lu ganti sesuka hati)
  const reviewOptions = [
    "☕ Kopinya enak banget",
    "🛋️ Tempatnya nyaman & bersih",
    "🧑‍🍳 Pelayanannya sangat ramah",
    "💻 Cocok buat WFC / nongkrong",
    "💸 Harganya terjangkau",
    "📶 WiFi-nya kencang"
  ];

  // Efek awal: Cek database apakah QR ini valid dan ada place_id nya
  useEffect(() => {
    const fetchCard = async () => {
      try {
        const docRef = doc(db, "qr_cards", qrId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.status === 'active' && data.place_id) {
            setPlaceId(data.place_id);
          } else {
            setError("Kartu ini belum diaktifkan oleh admin.");
          }
        } else {
          setError("QR Code tidak valid atau tidak ditemukan.");
        }
      } catch (err) {
        console.error("Database error:", err);
        setError("Terjadi kesalahan sistem.");
      } finally {
        setLoading(false);
      }
    };

    fetchCard();
  }, [qrId]);

  // Fungsi saat tag diklik (bisa pilih banyak/toggle)
  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // Fungsi pamungkas: Auto-Copy dan Redirect
  const handleLanjutReview = async () => {
    setIsRedirecting(true);
    
    // 1. Rangkai kata dari opsi yang dipilih user
    let finalReviewText = selectedTags.length > 0 
      ? selectedTags.join(". ") + "." 
      : "";

    // 2. Eksekusi Auto-Copy ke Clipboard (jika ada teks yang dipilih)
    if (finalReviewText) {
      try {
        await navigator.clipboard.writeText(finalReviewText);
        // Sengaja dipasang alert biar user ngeh kalau teks udah otomatis ter-copy
        alert("Teks ulasan berhasil disalin otomatis!\n\nSilakan PASTE (Tempel) di kolom deskripsi Google Maps nanti.");
      } catch (err) {
        console.error("Gagal copy teks:", err);
      }
    }

    // 3. Langsung lempar ke Google Maps
    let targetUrl = placeId;
    if (targetUrl.startsWith('http')) {
      window.location.replace(targetUrl);
    } else {
      window.location.replace(`https://search.google.com/local/writereview?placeid=${targetUrl}`);
    }
  };

  // --- Rendering UI ---

  // Jika masih loading atau error, tampilkan teks biasa
  if (loading) return <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'sans-serif' }}><h3>Memeriksa QR Code...</h3></div>;
  if (error) return <div style={{ textAlign: 'center', marginTop: '40vh', color: 'red', fontFamily: 'sans-serif' }}><h3>{error}</h3></div>;

  // UI Utama Landing Page "Tap-to-Review" Eunoia
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '30px 20px', fontFamily: 'sans-serif', textAlign: 'center' }}>
      
      <h2 style={{ marginBottom: '10px', color: '#111' }}>Bantu Kami Jadi Lebih Baik!</h2>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '30px', lineHeight: '1.5' }}>
        Pilih apa saja yang kamu suka dari tempat ini. Nggak perlu repot ngetik!
      </p>

      {/* Grid Tombol Pilihan */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginBottom: '40px' }}>
        {reviewOptions.map((tag, index) => (
          <button
            key={index}
            onClick={() => toggleTag(tag)}
            style={{
              padding: '12px 16px',
              borderRadius: '25px',
              border: selectedTags.includes(tag) ? '2px solid #000' : '1px solid #ddd',
              background: selectedTags.includes(tag) ? '#000' : '#fff',
              color: selectedTags.includes(tag) ? '#fff' : '#333',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: selectedTags.includes(tag) ? 'bold' : 'normal',
              transition: 'all 0.2s ease',
              boxShadow: selectedTags.includes(tag) ? '0 4px 8px rgba(0,0,0,0.2)' : 'none'
            }}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Tombol Aksi Utama */}
      <button
        onClick={handleLanjutReview}
        disabled={isRedirecting}
        style={{
          width: '100%',
          padding: '16px',
          borderRadius: '12px',
          background: selectedTags.length > 0 ? '#0066cc' : '#333',
          color: '#fff',
          fontSize: '16px',
          fontWeight: 'bold',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          transition: 'background 0.3s'
        }}
      >
        {isRedirecting 
          ? "Mengarahkan..." 
          : (selectedTags.length > 0 ? "Copy Teks & Buka Maps" : "Langsung Buka Maps")}
      </button>
      
      {/* Petunjuk Tambahan */}
      {selectedTags.length > 0 && (
        <p style={{ fontSize: '12px', color: '#888', marginTop: '15px', lineHeight: '1.4' }}>
          *Teks akan otomatis tersalin. Di halaman Google Maps, <b>Klik Bintang 5</b> lalu tekan tahan di kolom teks dan pilih <b>PASTE (Tempel)</b>.
        </p>
      )}
      
    </div>
  );
};

export default Scanner;