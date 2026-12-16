# SPL.2 & SUP.1 / SUP.7 / SUP.8 / SUP.9 / SUP.10 — Sürüm, Yapılandırma, Kalite ve Destek Planı

**Proje:** BU Akademik Veri Toplama ve Yönetim Sistemi (Ekip 02)  
**Standart:** ISO/IEC 15504 (SPICE) — SPL.2, SUP.1, SUP.7, SUP.8, SUP.9, SUP.10

---

## 1. Sürüm Yayınlama ve Dağıtım Stratejisi (SPL.2)

- **Sürüm Numaralandırma (SemVer):** `MAJOR.MINOR.PATCH` (Mevcut sürüm: **`v1.0.0`** — `VERSION`, `CHANGELOG.md`, `frontend/package.json` ve `/api/health/` üzerinden izlenir).
- **Hedef Çalışma Ortamı:** Ekip 02 Container (`10.10.10.102`) — Web `0.0.0.0:3000` (dış `3002`), API `0.0.0.0:4000` (dış `4002`), Merkezi DB `10.10.10.118:5432` (`belekuni`, SSL `require`).
- **Yayınlama Ön Koşul Kontrol Listesi:**
  1. `manage.py check` ve `manage.py test` tüm testlerden geçer.
  2. `vite build` hatasız tamamlanır.
  3. `backend/generate_schema_sql.py` ile üretilen şema betiği Ekip 18 (DBA) tarafından merkezi veritabanına uygulanır.
  4. Sunucuda `.env` doldurulur ve `docker compose -f docker-compose.server.yml up -d --build` çalıştırılır.
  5. İlk kurulumda `docker compose -f docker-compose.server.yml exec backend python manage.py create_admin` (ve isteğe bağlı `seed_data`) çalıştırılır.
- **Yedekleme ve Kurtarma:** Kaynak kod ve yapılandırma GitHub üzerinde versiyonlanır; veritabanı yedekleme ve `audit_logs` takibi merkezi PostgreSQL 17 sunucusu (Ekip 18) altyapısı üzerinden yürütülür.

---

## 2. Yapılandırma Yönetimi ve Dallandırma Stratejisi (SUP.8)

- **Yapılandırmaya Tabi Öğeler (Baseline):** `backend/`, `frontend/src/`, `docker-compose.server.yml`, `.env.server.example`, `VERSION`, `CHANGELOG.md`, `docs/spice/*`, `README.md`.
- **Git Dallandırma (Branching) Modeli:**
  - `main`: Canlıya (sunucuya) çıkan kararlı sürüm dalı (`v1.0.0`).
  - `dev`: Tüm geliştirme ve entegrasyon testlerinin birleştiği dal.
  - `feature/<kisa-ad>` / `fix/<kisa-ad>`: Özellik ve hata düzeltme dalları.

---

## 3. Kalite Garantisi Metrikleri (SUP.1)

| Metrik | Hedef Değer | Ölçüm Yöntemi | Mevcut Durum |
| :--- | :--- | :--- | :--- |
| API Test Başarı Oranı | %100 | `manage.py test activities accounts groups` | %100 (9/9 test geçti) |
| Frontend Üretim Derlemesi | 0 Hata | `npm run build` (`vite build`) | Başarılı |
| DBA SQL Yasaklı İfade Sayısı | 0 | Regex tarama kontrolü | 0 ihlal |
| Kritik / Açık Güvenlik Riski | 0 | Kod & KVKK denetimi | 0 açık risk |

---

## 4. Problem Çözüm (SUP.9) ve Değişiklik Yönetimi Kayıtları (SUP.10)

### Problem Kayıtları (SUP.9)

| Problem ID | Tespit Edilen Sorun | Şiddet | Kök Neden | Uygulanan Çözüm ve Doğrulama | Durum |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **PRB-01** | `activities_publication.pub_type` kısaltması DBA isimlendirme kuralıyla çelişiyordu | Orta | İlk model tasarımında kısaltma kullanılması | `publication_type` olarak yeniden adlandırıldı ve başlangıç migration'ı güncellendi. | Kapalı |
| **PRB-02** | Şema betiği başlık yorumunda geçen komut isimleri otomatik DBA anahtar kelime taramasında yanlış pozitif riski doğurdu | Orta | Yorum satırında yasaklı DDL komut adlarının geçmesi | Yorum satırı sadeleştirildi; regex taramasında `0` ihlal doğrulandı (`TC-08`). | Kapalı |
| **PRB-03** | Dışa açık kayıt ve yönetici bootstrap akışında üretim sertleştirme gereksinimi | Kritik | İlk prototip aşamasında doğrudan aktif kayıt oluşturulması | Kayıtlar `is_active=False` yönetici onayına bağlandı; yönetici hesabı `create_admin` ile izole edildi (`TC-02`, `TC-11`). | Kapalı |

### Değişiklik Talepleri (SUP.10)

| Değişiklik ID | Talep Tanımı | Etki Alanı | Sürüm | Durum |
| :--- | :--- | :--- | :---: | :---: |
| **CHG-01** | Ekip 02 sunucusu için `--network host`, `:3000/:4000` portları ve merkezi SSL DB uyarlaması | `settings.py`, `docker-compose.server.yml`, `nginx.conf.template` | `v1.0.0` | Tamamlandı |
| **CHG-02** | Araştırma grubu üye ekleme/çıkarma arayüzü, sayfalama, CV PDF/BibTeX dışa aktarma | `DashboardPage.jsx`, `Pagination.jsx`, `ResearcherProfilePage.jsx` | `v1.0.0` | Tamamlandı |
| **CHG-03** | Açık vitrin doğrulama (`reference_url`, `verification_status`) ve Yönetici Doğrulama Ekranı | `BaseActivity`, `AdminVerificationQueueView`, `generate_schema_sql.py` | `v1.0.0` | Tamamlandı |
| **CHG-04** | Üretim sertleştirmesi: kayıt onay akışı, `.dockerignore`, güvenlik başlıkları | `accounts/`, `LoginPage.jsx`, `RegisterPage.jsx` | `v1.0.0` | Tamamlandı |

---

## 5. Dokümantasyon Standartları (SUP.7)

Tüm teknik ve süreç dokümanları Markdown + Mermaid formatında `docs/` ve `docs/spice/` dizinlerinde sürüm kontrolü altında tutulur; güncellemeler commit geçmişi ile izlenir.
