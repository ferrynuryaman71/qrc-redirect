import os
import csv

# Path folder tempat QR code disimpan
folder_path = r'D:\Eksperimen\qr-card\qrc-redirect\Hasil_QR_Eunoia'

# Nama file CSV output
csv_file = os.path.join(folder_path, 'data.csv')

# Template link (ubah sesuai kebutuhan)
link_template = 'https://example.com/redirect/{}'

# Ambil semua file PNG di folder
files = [f for f in os.listdir(folder_path) if f.lower().endswith('.png')]
files.sort()  # biar urut QRC-001, QRC-002, dst

# Tulis ke CSV
with open(csv_file, 'w', newline='', encoding='utf-8') as csvfile:
    writer = csv.writer(csvfile)
    writer.writerow(['Nomor', 'Link', 'Nama'])  # header

    for filename in files:
        nomor = filename.split('.')[0]  # ambil QRC-001
        link = link_template.format(nomor)
        writer.writerow([nomor, link, filename])

print(f'{len(files)} baris berhasil ditulis ke {csv_file}')
