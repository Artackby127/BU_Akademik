# Akademik Veri Yönetim Sistemi (BU Akademik) — Gereksinim ve Veritabanı Tasarımı

Bu doküman, *Akademik Veri Yönetim Sistemi: Ön Araştırma, Gereksinim Analizi ve Geliştirme Planı* raporundaki **1. Aşama (Gereksinim ve Veritabanı Tasarımı)** kapsamında hazırlanmıştır.

---

## 1. Kullanıcı Rolleri ve Yetkilendirme

| Rol | Kod | Yetkiler |
| :--- | :--- | :--- |
| **Ziyaretçi / Öğrenci** | `public` (girişsiz) | Herkese açık ana sayfa, araştırmacı dizini, araştırmacı profilleri, araştırma grupları ve 8 faaliyet kategorisi üzerinde arama/filtreleme ve okuma. |
| **Akademisyen** | `academic` | Sisteme güvenli giriş (JWT), kendi profil/iletişim/şifre bilgilerini güncelleme, 8 akademik faaliyet kategorisinde kendi kayıtlarını ekleme/düzenleme/silme, araştırma gruplarını görüntüleme ve üye olduğu gruplara çalışma bağlama. |
| **Bölüm Yöneticisi / Admin** | `admin` (`is_staff` / `department_admin`) | Tüm akademisyen hesaplarını, araştırma gruplarını ve akademik faaliyetleri yönetme; Django Admin ve yönetim uç noktalarına tam erişim. |

---

## 2. Varlık-İlişki (ER) Diyagramı

```mermaid
erDiagram
    USER ||--o| ACADEMIC_PROFILE : "has"
    USER ||--o{ PUBLICATION : "owns"
    USER ||--o{ PROJECT : "owns"
    USER ||--o{ THESIS : "advises"
    USER ||--o{ PATENT : "owns"
    USER ||--o{ AWARD : "receives"
    USER ||--o{ COURSE : "teaches"
    USER ||--o{ SCIENTIFIC_EVENT : "attends"
    USER ||--o{ MEMBERSHIP : "holds"
    USER ||--o{ RESEARCH_GROUP_MEMBER : "joins"
    RESEARCH_GROUP ||--o{ RESEARCH_GROUP_MEMBER : "includes"
    RESEARCH_GROUP ||--o{ PUBLICATION : "produces"
    RESEARCH_GROUP ||--o{ PROJECT : "conducts"

    USER {
        int id PK
        string username UK
        string email UK
        string password_hash
        string first_name
        string last_name
        string role
        boolean is_active
    }

    ACADEMIC_PROFILE {
        int id PK
        int user_id FK
        string title
        string department
        string faculty
        text research_areas
        text biography
        string office_location
        string phone
        string orcid_id
        string scholar_url
        string yoksis_url
        string website_url
        string avatar_url
        boolean is_public
    }

    RESEARCH_GROUP {
        int id PK
        string name
        string slug UK
        string short_code
        string department
        text description
        text research_topics
        int founded_year
        string website_url
        string contact_email
        boolean is_active
    }

    RESEARCH_GROUP_MEMBER {
        int id PK
        int group_id FK
        int researcher_id FK
        string role
        date joined_date
    }

    PUBLICATION {
        int id PK
        int owner_id FK
        int research_group_id FK
        string title
        string pub_type
        string authors
        string venue
        int year
        string volume_issue_pages
        string doi
        string index_type
        int citation_count
        string url
        text abstract
        boolean is_public
    }

    PROJECT {
        int id PK
        int owner_id FK
        int research_group_id FK
        string title
        string project_code
        string funding_agency
        string role
        date start_date
        date end_date
        string status
        string budget
        text summary
        boolean is_public
    }

    THESIS {
        int id PK
        int owner_id FK
        string title
        string student_name
        string level
        string institute
        int year
        string status
        text summary
        boolean is_public
    }

    PATENT {
        int id PK
        int owner_id FK
        string title
        string application_number
        string patent_type
        string status
        date application_date
        date grant_date
        text summary
        boolean is_public
    }

    AWARD {
        int id PK
        int owner_id FK
        string title
        string institution
        int year
        string category
        text description
        boolean is_public
    }

    COURSE {
        int id PK
        int owner_id FK
        string code
        string title
        string level
        string semester
        int academic_year
        int ects
        text syllabus_summary
        boolean is_public
    }

    SCIENTIFIC_EVENT {
        int id PK
        int owner_id FK
        string title
        string event_type
        string role
        string location
        date event_date
        text description
        boolean is_public
    }

    MEMBERSHIP {
        int id PK
        int owner_id FK
        string organization
        string role
        int start_year
        int end_year
        boolean is_current
        text description
        boolean is_public
    }
```

---

## 3. Modüller ve API Tasarımı

### Kimlik Doğrulama & Profil (`/api/auth/`, `/api/researchers/`)
- `POST /api/auth/login/` — JWT Access & Refresh token alımı
- `POST /api/auth/refresh/` — Token yenileme
- `POST /api/auth/register/` — Yeni akademisyen kaydı
- `GET/PATCH /api/auth/me/` — Giriş yapan kullanıcının profil ve hesap bilgileri
- `POST /api/auth/change-password/` — Şifre güncelleme
- `GET /api/researchers/` — Herkese açık araştırmacı dizini (arama, unvan, bölüm, çalışma alanı filtreleri)
- `GET /api/researchers/<id>/` — Araştırmacı detay profili ve tüm 8 kategorideki herkese açık faaliyetleri

### Akademik Faaliyetler (`/api/activities/`)
Her kategori için standart REST CRUD + arama/filtreleme + `mine=true` filtresi:
1. `/api/activities/publications/` (**Yayınlar**)
2. `/api/activities/projects/` (**Projeler**)
3. `/api/activities/theses/` (**Tezler**)
4. `/api/activities/patents/` (**Patentler**)
5. `/api/activities/awards/` (**Ödüller**)
6. `/api/activities/courses/` (**Dersler**)
7. `/api/activities/events/` (**Etkinlikler**)
8. `/api/activities/memberships/` (**Üyelikler**)

### Kontrol Paneli & Global Arama (`/api/dashboard/`, `/api/search/`)
- `GET /api/dashboard/summary/` — Giriş yapan akademisyenin 8 kategori bazlı toplam sayıları, yıl bazlı dağılımı ve son kayıtları
- `GET /api/public/overview/` — Ana sayfa için kurum geneli özet istatistikler ve son eklenen çalışmalar
- `GET /api/search/?q=...&category=...` — Araştırmacılar, araştırma grupları ve 8 faaliyet kategorisi arasında birleşik arama

### Araştırma Grupları (`/api/groups/`)
- `GET/POST /api/groups/` — Araştırma grupları listesi ve oluşturma
- `GET/PATCH/DELETE /api/groups/<slug>/` — Grup detayı (üyeler, ortak yayınlar ve projeler dahil)
- `POST /api/groups/<slug>/members/` — Gruba akademisyen ekleme / çıkarma
