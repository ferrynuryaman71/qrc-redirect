import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

const Scanner = () => {
  const { qrId } = useParams();
  
  const [placeId, setPlaceId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [selectedTags, setSelectedTags] = useState([]);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Opsi ulasan gen z, sengaja general supaya cocok untuk semua bidang
  // (kantor, restoran, hotel, startup, dll)
  const reviewOptions = [
    "pelayanannya ramah parah, fast response, dan semua kebutuhan di-handle serius tanpa drama",
    "tempatnya bersih, rapi, dan nyaman banget, vibes-nya bikin betah lama-lama",
    "timnya profesional, komunikatif, dan sat-set kasih solusi, kerjanya beneran bisa diandelin",
    "kualitasnya top tier, sesuai ekspektasi, dan worth it banget sama yang dibayar",
    "overall pengalamannya menyenangkan dari awal sampai akhir, auto balik lagi dan rekomen ke bestie"
  ];

  // Tiap poin jadi satu kalimat sendiri (huruf depan kapital, diakhiri titik)
  const toSentence = (text) => text.charAt(0).toUpperCase() + text.slice(1) + ".";

  // Efek khusus buat ganti nama Tab di Browser
  useEffect(() => {
    document.title = "Qrr Sapatech";
  }, []);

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
            setError("Waduh, kartu ini belum diaktifkan sama admin nih.");
          }
        } else {
          setError("Yah, QR Code-nya gak valid atau gak ketemu.");
        }
      } catch (err) {
        console.error("Database error:", err);
        setError("Duh, lagi ada kendala sistem nih.");
      } finally {
        setLoading(false);
      }
    };

    fetchCard();
  }, [qrId]);

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleLanjutReview = async () => {
    setIsRedirecting(true);
    
    let finalReviewText = "";
    
    // Rangkai poin jadi ulasan utuh: pembuka + tiap poin jadi kalimat sendiri
    if (selectedTags.length > 0) {
      const opener =
        selectedTags.length === 1
          ? "Jujur recommended banget!"
          : selectedTags.length === 2
          ? "Gak nyesel ke sini!"
          : "Fix ini sih wajib dicoba!";
      finalReviewText = [opener, ...selectedTags.map(toSentence)].join(" ");
    }

    if (finalReviewText) {
      try {
        await navigator.clipboard.writeText(finalReviewText);
        alert("Kalimat udah ke-copy! ✨\n\nDi Google tinggal pilih bintang, terus PASTE (tempel) di kolom ulasan ya.");
      } catch (err) {
        console.error("Gagal copy teks:", err);
      }
    }

    let targetUrl = placeId;
    if (targetUrl.startsWith('http')) {
      window.location.replace(targetUrl);
    } else {
      window.location.replace(`https://search.google.com/local/writereview?placeid=${targetUrl}`);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '40vh', fontFamily: 'sans-serif' }}><h3>Lagi ngecek QR-nya ya Kak...</h3></div>;
  if (error) return <div style={{ textAlign: 'center', marginTop: '40vh', color: '#ff4d4f', fontFamily: 'sans-serif' }}><h3>{error}</h3></div>;

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '30px 20px', fontFamily: 'sans-serif', textAlign: 'center' }}>
      
      <h2 style={{ marginBottom: '10px', color: 'var(--text-h)' }}>Spill Pengalaman Kamu Dong! 🙌</h2>
      <p style={{ color: 'var(--text)', fontSize: '14px', marginBottom: '30px', lineHeight: '1.5' }}>
        Tap poin yang relate, nanti auto dirangkai jadi review yang kece.
      </p>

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

      <button
        onClick={handleLanjutReview}
        disabled={isRedirecting}
        style={{
          width: '100%',
          padding: '16px',
          borderRadius: '12px',
          background: selectedTags.length > 0 ? '#0066cc' : '#222',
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
          ? "Sabar ya, lagi diarahkan..." 
          : (selectedTags.length > 0 ? "Copy & Gas ke Google 🚀" : "Langsung ke Google Aja")}
      </button>
      
      {selectedTags.length > 0 && (
        <p style={{ fontSize: '12px', color: '#888', marginTop: '15px', lineHeight: '1.4' }}>
          *Pas klik tombol, kalimatnya auto ke-copy. Di Google tinggal <b>pilih bintang</b>, terus <i>paste</i> di kolom ulasan. Mau diedit dikit biar makin personal juga boleh banget.
        </p>
      )}
      
    </div>
  );
};

export default Scanner;