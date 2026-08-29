import qrcode
from PIL import Image, ImageDraw, ImageFont
import os

# Nama folder buat nyimpen hasil QR
output_folder = "Hasil_QR_Eunoia"
os.makedirs(output_folder, exist_ok=True)

# Ini domain Vercel lu yang baru aja live
base_url = "https://qrc-redirect.vercel.app/scan/"

print("Sabar bro, mesin lagi nyetak 100 QR Code...")

for i in range(1, 101):
    qr_id = f"QRC-{i:03d}" # Bikin format QRC-001, QRC-002, dst
    url = f"{base_url}{qr_id}"
    
    # 1. Bikin pola QR Code-nya
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=15, # Makin gede angkanya, resolusi QR makin tinggi
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="black", back_color="white").convert('RGB')
    
    # 2. Siapin "kertas" putih tambahan di bawah QR buat nulis teks
    qr_width, qr_height = qr_img.size
    new_height = qr_height + 80 # Nambah ruang 80 pixel di bawah
    new_img = Image.new('RGB', (qr_width, new_height), 'white')
    new_img.paste(qr_img, (0, 0))
    
    # 3. Tulis ID di bawah QR
    draw = ImageDraw.Draw(new_img)
    try:
        # Pake font Arial bawaan Windows biar rapi
        font = ImageFont.truetype("arial.ttf", 45) 
    except IOError:
        font = ImageFont.load_default()
        
    text = qr_id
    
    # Kalkulasi biar teksnya persis di tengah (center)
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    text_width = right - left
    text_x = (qr_width - text_width) / 2
    text_y = qr_height + 10 # Jarak teks dari QR Code
    
    draw.text((text_x, text_y), text, fill="black", font=font)
    
    # 4. Save gambar jadi PNG
    file_name = f"{output_folder}/{qr_id}.png"
    new_img.save(file_name)

print(f"MANTAP! 100 File PNG siap cetak udah ada di folder '{output_folder}'.")