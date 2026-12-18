# Sürüm Notları (CHANGELOG)

Bu projede [Semantic Versioning (SemVer)](https://semver.org/) standardı (`MAJOR.MINOR.PATCH`) takip edilir.

## [1.1.0] - 2026-12-18

### Değiştirilenler ve Eklenenler
- **Kurumsal Kimlik Renk Paleti:** Açık tema (`#f6f4f3`, `#ffffff`, `#b3261e`) ve Koyu tema (`#07080c`, `#d4af6a`, `#e5484d`) ile önem düzeyi renkleri (`#7a1612`, `#dc2626`, `#f59e0b`, `#2563eb`, `#16a34a`) güncellendi.
- **Tema Geçiş Desteği:** Üst gezinme çubuğuna (`Navbar`) Açık/Koyu tema değiştirici ve tarayıcı tercihi kalıcılığı (`localStorage`) eklendi.
- **Hero Gradyan Yumuşatma:** Hero alanının alt kenar çizgisi kaldırılarak iki tema için çok duraklı dikey zemin geçişi ve koyu temada tam genişlikli kızıl hero gradyanı uygulandı.

## [1.0.0] - 2026-12-16

### Eklenenler
- **Kullanıcı ve Profil Yönetimi:** JWT kimlik doğrulama (`/api/auth/login/`, `/refresh/`), yönetici onaylı kayıt akışı (`/register/`), şifre güncelleme, akademik profil düzenleme ve herkese açık Araştırmacı Dizini + 8 sekmeli Profil Sayfası.
- **8 Akademik Faaliyet Modülü:** Yayınlar, Projeler, Tezler, Patentler, Ödüller, Dersler, Bilimsel Etkinlikler ve Üyelikler için sahiplik korumalı tam CRUD API ve şema güdümlü kontrol paneli formları.
- **Araştırma Grupları Modülü:** Laboratuvar/grup oluşturma, lider/yönetici tarafından üye ekleme-çıkarma ve ortak yayın/projeleri sergileyen tek sayfa vitrin.
- **Doğrulama ve Yönetim:** Tüm faaliyetlerde haricî doğrulama/kaynak bağlantısı (`reference_url`), yönetici doğrulama kuyruğu (`/api/admin/verifications/`, *"Kurum Doğrulamalı"* rozeti) ve kullanıcı rol/aktiflik yönetimi (`/api/auth/admin/users/`).
- **Arama, Filtreleme ve Dışa Aktarma:** Birleşik arama (`/api/search/`), dinamik bölüm/unvan filtreleri, listelerde sayfalama, CV Yazdır/PDF ve yayınlar için BibTeX (`.bib`) indirme.
- **Altyapı ve Dağıtım:** Ekip 02 sunucusu için `--network host` uyumlu `docker-compose.server.yml`, merkezi PostgreSQL 17 SSL/şema desteği, `create_admin` / KVKK uyumlu `seed_data`, `generate_schema_sql.py` DBA DDL üreticisi ve `/api/health/` uç noktası.
- **SPICE (ISO/IEC 15504) Dokümantasyonu:** Gereksinim/izlenebilirlik, tasarım, test raporu, risk/proje yönetimi, sürüm/destek ve kullanım kılavuzu (`docs/spice/`).
