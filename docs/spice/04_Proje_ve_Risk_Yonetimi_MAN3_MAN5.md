# MAN.3 & MAN.5 — Proje Yönetimi ve Risk Yönetimi Planı

**Proje:** BU Akademik Veri Toplama ve Yönetim Sistemi (Ekip 02)  
**Standart:** ISO/IEC 15504 (SPICE) — MAN.3 (Proje Yönetimi) & MAN.5 (Risk Yönetimi)

---

## 1. Kapsam ve Yaşam Döngüsü Modeli (MAN.3)

Proje **Aşamalı / İteratif Yaşam Döngüsü** modeliyle 5 iş paketine bölünmüştür:

```mermaid
flowchart LR
    A1["1. Gereksinim & DB Tasarımı"] --> A2["2. Arka Uç & API Geliştirme"]
    A2 --> A3["3. Ön Yüz Arayüzleri"]
    A3 --> A4["4. Arama, Gruplar & Entegrasyon"]
    A4 --> A5["5. SPICE Testleri, DBA & Sunucu Dağıtımı"]
```

### Sorumluluk Matrisi (RACI)

| İş Paketi | Artaç Kabay (Ekip 02) | Dr. Seyitali İlyas (Danışman) | Ekip 18 (DBA) |
| :--- | :---: | :---: | :---: |
| Gereksinim Analizi ve Mimari Tasarım | **R / A** | **C / I** | I |
| Backend (Django/DRF) & Frontend (React) Kodlama | **R / A** | I | - |
| Merkezi Veritabanı Şema Onayı & Tablo Kurulumu | R | I | **A / R** |
| Test Senaryoları ve Doğrulama | **R / A** | **C** | - |
| Sunucu Dağıtımı (`ekip02`) ve Sürüm Teslimi | **R / A** | **I** | I |

*(R: Sorumlu, A: Onaylayıcı, C: Danışılan, I: Bilgilendirilen)*

---

## 2. Risk Analizi ve Azaltma Planı (MAN.5)

| Risk ID | Risk Tanımı | Olasılık | Etki | Öncelik | Azaltma ve Önleyici Faaliyet |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **RSK-01** | Merkezi veritabanında (`10.10.10.118`) DDL yetkisi olmadığı için uygulamanın başlangıçta `migrate` çalıştırıp hata vermesi | Yüksek | Yüksek | **Kritik** | `entrypoint.sh` içinde `RUN_MIGRATIONS=0` varsayılan yapıldı; DDL ifadeleri `generate_schema_sql.py` aracılığıyla DBA onayına ayrıldı. |
| **RSK-02** | Okul sunucusunda Docker bridge ağının internet/DNS hatası vermesi | Yüksek | Yüksek | **Kritik** | `docker-compose.server.yml` içinde hem build hem runtime için `--network host` (`network: host` / `network_mode: host`) ve `127.0.0.1:4000` Nginx proxy yapılandırıldı. |
| **RSK-03** | Test ortamında gerçek kişi adlarının veya şifrelerin KVKK ihlaline yol açması | Orta | Yüksek | **Yüksek** | `seed_data.py` içinde gerçek kişi/şifre verisi kullanılmadan kurgusal vitrin hesapları (`deniz.ornek`, `umut.aktas`, `baris.yildirim`, `ece.karahan`) tanımlandı. |
| **RSK-04** | Veritabanı şifresinin GitHub deposuna sızması | Orta | Yüksek | **Yüksek** | `.env` dosyası `.gitignore` kapsamına alındı; depoda yalnızca yer tutucu içeren `.env.server.example` şablonu tutuldu. |
| **RSK-05** | Paylaşımlı sunucuda (2 CPU / 8 GB RAM) aşırı bağlantı veya polling yükü oluşması | Düşük | Orta | **Orta** | `CONN_MAX_AGE=0` tutuldu; `/api/health/` uç noktası veritabanı sorgusu atmayacak şekilde tasarlandı. |
| **RSK-06** | Bir akademisyenin başka akademisyenin kayıtlarını veya gruplarını yetkisiz değiştirmesi | Düşük | Yüksek | **Yüksek** | `IsOwnerOrAdminOrReadOnly` ve grup lideri kontrolü backend seviyesinde zorunlu kılındı ve `TC-04`/`TC-05`/`TC-06` ile doğrulandı. |
| **RSK-07** | Üretim ortamında sabit test kimlik bilgileriyle veya kontrolsüz dış kayıtla yetkisiz panel erişimi | Orta | Kritik | **Kritik** | İstemci tarafında sabit kimlik bilgisi bulundurulmadı; yönetici hesabı `create_admin` ile ayrıştırıldı ve yeni kayıtlar yönetici onayına (`is_active=False`) bağlandı. |

---

## 3. Aşama Takip Özeti ve Çıkarılan Dersler (MAN.3)

| Aşama | Planlanan İş Paketi | Durum | Çıkarılan Dersler / Notlar |
| :--- | :--- | :---: | :--- |
| 1. Aşama | Gereksinim ve Veritabanı Tasarımı | Tamamlandı | Merkezi PostgreSQL 17 DDL kısıtları nedeniyle şema/kolon standartları en baştan DBA kurallarına göre hizalandı. |
| 2. Aşama | Arka Uç ve API Geliştirme | Tamamlandı | 8 faaliyet kategorisi `BaseActivity` ve `BaseActivityViewSet` ile tek merkezde toplandığı için yeni alanlar (`reference_url`, `verification_status`) tekrarsız eklendi. |
| 3. Aşama | Ön Yüz Arayüzlerinin Kodlanması | Tamamlandı | Şema güdümlü form yapısı (`activitySchemas.js`) sayesinde 8 kategorinin tamamı tek modal bileşeniyle yönetildi. |
| 4. Aşama | Arama, Filtreleme ve Entegrasyon | Tamamlandı | Sayfalama, grup üye yönetimi ve CV/BibTeX dışa aktarma ile kullanıcı deneyimi tamamlandı. |
| 5. Aşama | SPICE Doğrulama, Güvenlik Sertleştirme ve Dağıtım Hazırlığı | Tamamlandı | Üretim güvenliği için yönetici onaylı kayıt akışı, reverse proxy başlıkları ve `.dockerignore` yapılandırması tamamlandı. |
