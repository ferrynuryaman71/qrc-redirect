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

  // Opsi ulasan versi santai & gen z friendly
  const reviewOptions = [
    "pelayanannya sat-set & ramah abis",
    "tempatnya bersih, aesthetic & nyaman",
    "fasilitasnya lengkap, gak ada obat",
    "suasananya chill, betah banget",
    "worth it parah, puas pokoknya",
    "harganya aman di kantong, kualitas jempolan"
  ];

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
    
    // Rangkai kata jadi satu kalimat utuh yang natural ala obrolan
    if (selectedTags.length > 0) {
      if (selectedTags.length === 1) {
        finalReviewText = `Suka banget sama tempat ini karena ${selectedTags[0]}.`;
      } else if (selectedTags.length === 2) {
        finalReviewText = `Tempatnya mantap, karena ${selectedTags[0]} dan ${selectedTags[1]}.`;
      } else {
        // Kalau milih lebih dari 2, digabung pakai koma dan kata 'serta' di ujung
        const allButLast = selectedTags.slice(0, -1).join(", ");
        const last = selectedTags[selectedTags.length - 1];
        finalReviewText = `Puas banget dateng kesini karena ${allButLast}, serta ${last}.`;
      }
    }

    if (finalReviewText) {
      try {
        await navigator.clipboard.writeText(finalReviewText);
        alert("Teks-nya udah otomatis disalin jadi satu kalimat rapi, Kak!\n\nTinggal PASTE (Tempel) aja ya di kolom ulasan Google Maps nanti.");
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
      
      <h2 style={{ marginBottom: '10px', color: '#111' }}>Bantu Review Tempat Ini Yuk! 🙌</h2>
      <p style={{ color: '#666', fontSize: '14px', marginBottom: '30px', lineHeight: '1.5' }}>
        Tinggal tap-tap aja poin di bawah ini, nanti otomatis dirangkai jadi kalimat!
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
          : (selectedTags.length > 0 ? "Salin Kalimat & Buka Maps 🚀" : "Langsung Buka Maps Aja")}
      </button>
      
      {selectedTags.length > 0 && (
        <p style={{ fontSize: '12px', color: '#888', marginTop: '15px', lineHeight: '1.4' }}>
          *Pilihan bakal otomatis dirangkai jadi satu kalimat utuh. Di Google Maps nanti, <b>Pilih Bintang 5</b> terus *paste* di kolom ulasan ya!
        </p>
      )}
      
    </div>
  );
};

export default Scanner;