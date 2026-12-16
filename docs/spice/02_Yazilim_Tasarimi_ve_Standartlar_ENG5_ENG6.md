# ENG.5 & ENG.6 — Yazılım Tasarımı, Mimari ve Kodlama Standartları

**Proje:** BU Akademik Veri Toplama ve Yönetim Sistemi (Ekip 02)  
**Standart:** ISO/IEC 15504 (SPICE) — ENG.5 (Yazılım Tasarımı) & ENG.6 (Yazılım Yapılandırması)

---

## 1. Yüksek Seviyeli Sistem Mimarisi

```mermaid
flowchart LR
    Client["Kullanıcı Tarayıcısı\n(:3002 Web / :4002 API)"] --> Nginx["Frontend Container\nNginx :3000 + React Vite"]
    Nginx -- "/api/* & /admin/*" --> Gunicorn["Backend Container\nGunicorn + Django/DRF :4000"]
    Nginx -- "Statik SPA" --> ReactBundle["dist/ (HTML/CSS/JS)"]
    Gunicorn -- "SSL (sslmode=require)\nsearch_path=belek_academic" --> CentralDB["Merkezi PostgreSQL 17\n10.10.10.118:5432 (belekuni)"]
```

---

## 2. Veri Akışı ve Yetkilendirme Sıra Diyagramı (Sequence Diagram)

```mermaid
sequenceDiagram
    participant U as Akademisyen (React)
    participant N as Nginx (:3000)
    participant D as Django REST API (:4000)
    participant DB as PostgreSQL 17 (:5432)

    U->>N: POST /api/auth/login/ (username, password)
    N->>D: Proxy -> 127.0.0.1:4000
    D->>DB: SELECT accounts_user (PBKDF2 doğrulama)
    DB-->>D: Kullanıcı kaydı
    D-->>U: 200 OK (JWT Access + Refresh Token)

    U->>N: POST /api/activities/publications/ (Bearer Token)
    N->>D: Proxy + Authorization Header
    D->>D: JWT & IsOwnerOrAdminOrReadOnly kontrolü
    D->>DB: INSERT INTO belek_academic.activities_publication
    DB-->>D: Yeni kayıt ID
    D-->>U: 201 Created
```

---

## 3. Veritabanı ve Bileşen Tasarımı

- **Veritabanı Tasarımı:** Detaylı ER diyagramı [database_schema.md](../database_schema.md) dosyasında yer alır; PostgreSQL 17 şema DDL betiği [generate_schema_sql.py](../../backend/generate_schema_sql.py) ile üretilir.
- **Bileşen Yapısı:**
  - `accounts`: Kimlik doğrulama, özel `User` modeli, `AcademicProfile`, araştırmacı dizini ve yönetici kullanıcı yönetimi.
  - `groups`: `ResearchGroup`, `ResearchGroupMember` ve üye rol yönetimi.
  - `activities`: `BaseActivity` soyut sınıfından türeyen 8 akademik faaliyet modeli (`Publication`, `Project`, `Thesis`, `Patent`, `Award`, `Course`, `ScientificEvent`, `Membership`), kontrol paneli özeti ve birleşik arama.
  - `frontend/src`: Şema güdümlü (`activitySchemas.js`) tek merkezli form/CRUD mimarisi ile 8 kategoride kod tekrarı önlenmiştir.

---

## 4. Düşük Seviyeli İş Kuralları ve Yetki Algoritmaları (ENG.5)

1. **Kayıt ve Hesap Onay Akışı:**
   - Ziyaretçi `/register` üzerinden başvurduğunda `REQUIRE_ADMIN_APPROVAL_ON_REGISTER=1` ise kullanıcı `is_active=False` ve profil `is_public=False` olarak oluşturulur.
   - `CustomTokenObtainPairSerializer` pasif hesapların giriş denemesini açıklayıcı Türkçe mesajla reddeder.
   - Bölüm yöneticisi `AdminUserViewSet` üzerinden `is_active=True` yaptığında hesap aktifleşir ve akademisyenin profili vitrinde yayınlanır.
2. **Faaliyet Sahipliği ve Doğrulama Akışı:**
   - `BaseActivityViewSet` tüm 8 kategoride okuma işlemlerini yalnızca `is_public=True` veya kaydın sahibine açar; yazma/silme işlemlerini `IsOwnerOrAdminOrReadOnly` ile sınırlar.
   - `verification_status` ve `verification_note` standart CRUD serializer'larında salt okunurdur; yalnızca `IsDepartmentAdmin` yetkisine sahip `/verify/` uç noktası tarafından güncellenebilir.
3. **Yönetici Bootstrap Ayrımı (`create_admin`):**
   - Sistem yöneticisi `.env` içindeki `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` değerlerinden oluşturulur ve `AcademicProfile.is_public=False` tutularak araştırmacı vitrininden ayrıştırılır.

---

## 5. Kodlama ve Veri Tanımlama Standartları (ENG.6)

- **Python / Django:** PEP 8 uyumlu modüler yapı; ortak iş mantığı mixin ve taban sınıflarda (`BaseActivity`, `BaseActivityViewSet`, `OwnerInfoMixin`) toplanır.
- **Veritabanı İsimlendirme (DBA Uyumlu):** Tüm tablo ve kolon adları `snake_case` ve kısaltmasızdır (`publication_type`, `research_areas`, `student_name`); mantıksal bayraklar `is_` ön eki taşır (`is_public`, `is_active`, `is_current`).
- **Güvenlik:** Şifreler PBKDF2-SHA256 ile hash'lenir; API kimlik doğrulaması `SimpleJWT` Bearer token ile yapılır; gizli anahtarlar ve veritabanı parolası `.env` içinde tutulup Git deposuna eklenmez.
- **Frontend:** React fonksiyonel bileşenleri, merkezî API istemcisi (`src/api/client.js`) üzerinden otomatik token yenileme (refresh) ve hata yakalama uygular.
