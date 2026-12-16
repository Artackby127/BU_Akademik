# Akademik Veri Yönetim Sistemi (BU Akademik)

Üniversite bünyesindeki akademisyenlerin bilimsel faaliyetlerini tek bir merkezde toplayıp yönetebildiği, ziyaretçilere açık araştırmacı profilleri ve araştırma grubu vitrinleri sunan web tabanlı platform.

## Mimari ve Teknoloji Yığını

- **Ön Yüz (Frontend):** React (Vite) + React Router + Lucide Icons + Nginx
- **Arka Uç (Backend):** Python 3.10 + Django 5.1 + Django REST Framework + SimpleJWT + Gunicorn
- **Veritabanı:** PostgreSQL 17 (merkezi sunucu `belekuni`, SSL + özel şema) / SQLite (yerel geliştirme yedeği)
- **Çalıştırma Ortamı:** Docker Compose (`--network host`)

## Temel Modüller

1. **Kullanıcı ve Profil Yönetimi:** JWT kimlik doğrulama, yönetici onaylı akademisyen kayıt akışı, şifre güncelleme, profil düzenleme ve herkese açık araştırmacı profili.
2. **8 Akademik Faaliyet Modülü:** Yayınlar, Projeler, Tezler, Patentler, Ödüller, Dersler, Bilimsel Etkinlikler ve Kurul/Dernek Üyelikleri (dış doğrulama bağlantısı ve yönetici onay durumu desteğiyle).
3. **Araştırma Grupları Modülü:** Laboratuvar ve çalışma gruplarının tanıtımı, grup üyelerinin yönetimi ve ortak yayın/projelerin tek sayfada sergilenmesi.
4. **Kontrol Paneli (Dashboard):** 8 kategori özeti, yıllara göre yayın dağılımı, faaliyet CRUD işlemleri, grup yönetimi ve yönetici doğrulama/kullanıcı panelleri.
5. **Arama ve Filtreleme:** Araştırmacılar, araştırma grupları ve 8 faaliyet kategorisi üzerinde birleşik arama, dinamik bölüm/unvan filtreleme ve sayfalama.

---

## Kurulum ve Çalıştırma

### 1. Sunucu Dağıtımı (`buavts.yaztasarim.com.tr` / Ekip 02)

Merkezi veritabanı (`10.10.10.118:5432`, `belekuni`) üzerinde DDL yetkisi Ekip 18 (DBA) tarafından yönetildiği için uygulama başlangıçta otomatik migration çalıştırmaz (`RUN_MIGRATIONS=0`).

1. **DBA Şema Üretimi (Şema Güncellemelerinde):**
   ```powershell
   python backend/generate_schema_sql.py <sema_adi>
   ```
2. **Ortam Değişkenlerinin Yapılandırılması:**
   `.env.server.example` şablonu `.env` olarak kopyalanır ve DBA veritabanı parametreleri (`POSTGRES_SCHEMA`, `POSTGRES_USER`, `POSTGRES_PASSWORD`), `DJANGO_SECRET_KEY` ve başlangıç yönetici bilgileri (`ADMIN_*`) tanımlanır.
3. **Konteynerlerin Başlatılması (`--network host`):**
   ```bash
   docker compose -f docker-compose.server.yml up -d --build
   ```
4. **Yönetici Hesabı ve Başlangıç Vitrin Verisi (DBA Şema Kurulumu Sonrası):**
   ```bash
   # Ortam degiskenlerindeki ADMIN_* bilgileriyle sistem yoneticisi hesabi olusturur
   docker compose -f docker-compose.server.yml exec backend python manage.py create_admin

   # Opsiyonel: KVKK uyumlu kurgusal vitrin verisi yukler
   docker compose -f docker-compose.server.yml exec backend python manage.py seed_data
   ```

- **Web Arayüzü (HTTPS):** `https://buavts.yaztasarim.com.tr` (container içi `0.0.0.0:3000` / dış port `3002`)
- **API Servisi (HTTPS):** `https://buavts.yaztasarim.com.tr/api/` (container içi `0.0.0.0:4000` / dış port `4002`)

---

### 2. Yerel Geliştirme Ortamı

**Arka Uç (Backend):**
```powershell
cd backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py create_admin --username <user> --email <mail> --password <pass>
.\.venv\Scripts\python.exe manage.py seed_data
.\.venv\Scripts\python.exe manage.py runserver 8000
```

**Ön Yüz (Frontend):**
```powershell
cd frontend
npm run dev
```

## Güvenlik ve Yetkilendirme Modeli

- **Sistem Yöneticisi İzolasyonu:** `manage.py create_admin` ile oluşturulan yönetici hesabı `is_public=False` olarak işaretlenir ve herkese açık araştırmacı dizininde listelenmez.
- **Vitrin Verisi:** `manage.py seed_data` komutu KVKK gereği kurgusal vitrin kayıtları oluşturur ve varsayılan olarak şifreli giriş kapalıdır (`--password` verilmedikçe).
- **Kayıt Onay Akışı:** `/register` üzerinden oluşturulan yeni hesaplar `is_active=False` durumunda açılır ve yönetici onayının ardından aktifleşir.

## Dokümantasyon

- Veritabanı tasarımı ve ER diyagramı: [`docs/database_schema.md`](docs/database_schema.md)
- Sürüm notları: [`CHANGELOG.md`](CHANGELOG.md)
- SPICE (ISO/IEC 15504) Dokümantasyon Seti:
  - [`docs/spice/01_Gereksinim_ve_Izlenebilirlik_ENG1_ENG4.md`](docs/spice/01_Gereksinim_ve_Izlenebilirlik_ENG1_ENG4.md)
  - [`docs/spice/02_Yazilim_Tasarimi_ve_Standartlar_ENG5_ENG6.md`](docs/spice/02_Yazilim_Tasarimi_ve_Standartlar_ENG5_ENG6.md)
  - [`docs/spice/03_Test_Stratejisi_Senaryolari_ve_Raporu_ENG6_ENG7_ENG8_SUP2.md`](docs/spice/03_Test_Stratejisi_Senaryolari_ve_Raporu_ENG6_ENG7_ENG8_SUP2.md)
  - [`docs/spice/04_Proje_ve_Risk_Yonetimi_MAN3_MAN5.md`](docs/spice/04_Proje_ve_Risk_Yonetimi_MAN3_MAN5.md)
  - [`docs/spice/05_Surum_Yapilandirma_ve_Destek_SPL2_SUP1_SUP7_SUP8_SUP9_SUP10.md`](docs/spice/05_Surum_Yapilandirma_ve_Destek_SPL2_SUP1_SUP7_SUP8_SUP9_SUP10.md)
  - [`docs/spice/06_Kullanici_ve_Yonetici_Kilavuzu_SUP7.md`](docs/spice/06_Kullanici_ve_Yonetici_Kilavuzu_SUP7.md)
