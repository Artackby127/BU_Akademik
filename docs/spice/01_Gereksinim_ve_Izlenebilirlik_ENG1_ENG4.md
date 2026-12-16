# ENG.1 & ENG.4 — Yazılım Gereksinimleri ve İzlenebilirlik Matrisi

**Proje:** BU Akademik Veri Toplama ve Yönetim Sistemi (Ekip 02)  
**Standart:** ISO/IEC 15504 (SPICE) — ENG.1 (Şartların Belirlenmesi) & ENG.4 (Yazılım Şartları Analizi)  
**Sürüm / Baseline:** `v1.0.0-baseline`

---

## 1. Paydaş Talepleri ve Öncelikli Yazılım Gereksinimleri

| Kod | Gereksinim Tanımı | Öncelik | Kaynak / Modül | Başarı / Kabul Kriteri |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | Akademisyenler sisteme kullanıcı adı ve şifre ile JWT tabanlı güvenli giriş yapabilmeli, yeni kayıt açabilmeli ve şifre güncelleyebilmelidir. | Zorunlu (P0) | Kullanıcı & Profil | `/api/auth/login/`, `/register/`, `/change-password/` uç noktaları 200/201 döner; hatalı mevcut şifrede 400 döner. |
| **REQ-02** | Akademisyenler unvan, bölüm, fakülte, çalışma alanları, biyografi, iletişim ve ORCID/Scholar/YÖK bağlantılarını düzenleyebilmelidir. | Zorunlu (P0) | Kullanıcı & Profil | `PATCH /api/auth/me/` değişikliği kaydeder ve `is_public=true` ise dizinde görünür. |
| **REQ-03** | Ziyaretçilere açık Araştırmacı Dizini ve her araştırmacı için 8 sekmeli Açık Profil sayfası sunulmalıdır. | Zorunlu (P0) | Açık Vitrin | `/api/researchers/` ve `/api/researchers/<id>/` yalnızca `is_public=True` kayıtları döndürür. |
| **REQ-04** | Akademisyenler 8 kategoride (**Yayınlar, Projeler, Tezler, Patentler, Ödüller, Dersler, Etkinlikler, Üyelikler**) CRUD işlemi yapabilmelidir. | Zorunlu (P0) | Akademik Faaliyetler | Tüm 8 REST uç noktası `POST/GET/PATCH/DELETE` destekler; sahip dışı kullanıcıya `403 Forbidden` döner. |
| **REQ-05** | Kayıtlar `is_public` bayrağı ile dışa açık veya taslak/gizli olarak işaretlenebilmelidir. | Yüksek (P1) | Akademik Faaliyetler | `is_public=false` kayıtlar ziyaretçi ve diğer kullanıcılardan gizlenir, kontrol panelinde *"Taslak"* rozeti ile görünür. |
| **REQ-06** | Bölüm bünyesindeki Araştırma Grupları oluşturulabilmeli, grup liderleri/yöneticiler üye ekleyip çıkarabilmeli ve tek sayfa grup vitrini sunulmalıdır. | Zorunlu (P0) | Araştırma Grupları | `/api/groups/<slug>/members/` lider/yönetici dışındaki isteklere `403`, yetkili isteklere `201/204` döner. |
| **REQ-07** | Giriş yapan akademisyenin 8 kategorideki toplam sayılarını, atıf toplamını ve yıllara göre yayın grafiğini sunan Kontrol Paneli bulunmalıdır. | Zorunlu (P0) | Kontrol Paneli | `/api/dashboard/summary/` kullanıcının özet istatistiklerini ve yıllara göre yayın dağılımını döner. |
| **REQ-08** | Ziyaretçiler araştırmacıları, grupları ve 8 faaliyet kategorisini anahtar kelime, kategori, unvan, bölüm ve yıla göre arayabilmelidir. | Zorunlu (P0) | Arama & Filtreleme | `/api/search/` ve `/api/researchers/filters/` dinamik filtre sonuçlarını döndürür. |
| **REQ-09** | Büyük listelerde sayfalama (pagination) ve profil sayfasında CV Yazdır/PDF ile BibTeX dışa aktarma desteği bulunmalıdır. | Orta (P2) | Ön Yüz Kullanılabilirlik | Sayfalama bileşeni 20+ kayıtta sonraki sayfaya geçer; BibTeX `.bib` dosyası indirilir. |
| **REQ-10** | Bölüm Yöneticisi (`admin`) kullanıcı rollerini ve hesap aktifliğini arayüzden yönetebilmelidir. | Yüksek (P1) | Yetki Yönetimi | `/api/auth/admin/users/` yönetici dışı isteklere `403`, yöneticiye `200` döner. |
| **REQ-11** | Sistem okul merkezi PostgreSQL 17 veritabanına `sslmode=require` ve `belek_<sema>` şemasıyla bağlanmalı; sunucuda DDL (`migrate`) çalıştırmamalıdır. | Zorunlu (P0) | Dış Arabirim / DB | `RUN_MIGRATIONS=0` iken DDL komutu çalışmaz; `generate_schema_sql.py` çıktısı yasaklı ifade içermez. |
| **REQ-12** | Test/geliştirme ortamında KVKK gereği yalnızca kurgusal sahte test verisi kullanılmalıdır. | Zorunlu (P0) | Güvenlik & KVKK | `seed_data` gerçek kişi/şifre içermez. |
| **REQ-13** | Açık vitrin doğrulaması için 8 faaliyet kategorisinde haricî kaynak bağlantısı (`reference_url`) girilebilmeli; bölüm yöneticisi kayıtları inceleyip `"Doğrulandı"` veya `"Düzeltme Gerekli"` durumuna alabilmelidir. | Yüksek (P1) | Doğrulama & Yönetici | Akademisyen kendi kaydını doğrulayamaz (`403`); yönetici `/api/admin/verifications/` ve `/verify/` ile onaylar. |
| **REQ-14** | Dışarıdan yapılan yeni akademisyen kayıtları varsayılan olarak pasif (`is_active=False`) ve vitrine kapalı başlamalı; yönetici onayının ardından giriş yapabilmelidir. | Yüksek (P1) | Güvenlik & Kayıt | Onaysız hesap giriş denemesi reddedilir; yönetici `PATCH /api/auth/admin/users/<id>/` ile onayladığında aktif olur. |
| **REQ-15** | Üretim derlemesinde sabit demo giriş bilgileri bulunmamalı; yönetici hesabı ortam değişkenleriyle (`create_admin`) vitrinden ayrı oluşturulmalıdır. | Zorunlu (P0) | Üretim Güvenliği | `LoginPage.jsx` demo buton/şifre içermez; `create_admin` hesabı `is_public=False` olarak oluşturulur. |

---

## 2. İç ve Dış Arabirim Gereksinimleri

| Arabirim | Yön | Protokol / Format | Açıklama |
| :--- | :--- | :--- | :--- |
| **İç Arabirim 1** | Ön Yüz (Nginx `:3000`) ↔ Arka Uç (Gunicorn `:4000`) | HTTP / JSON (REST + JWT Bearer) | `/api/*` ve `/admin/*` istekleri Nginx reverse proxy üzerinden `127.0.0.1:4000`'e iletilir. |
| **Dış Arabirim 1** | Arka Uç (`10.10.10.102`) ↔ Merkezi DB (`10.10.10.118:5432`) | PostgreSQL 17 TCP + SSL (`sslmode=require`) | `belekuni` veritabanı, `belek_<sema>` şeması; yalnızca DML (`SELECT/INSERT/UPDATE/DELETE`). |
| **Dış Arabirim 2** | Kullanıcı Tarayıcısı ↔ Ekip 02 Web/API | HTTP (`148.135.181.253:3002` / `:4002`) | Ziyaretçi ve akademisyen istemci erişimi. |

---

## 3. Gereksinim → Tasarım → Test İzlenebilirlik Matrisi

| Gereksinim | Tasarım Öğesi | Test Senaryosu / Doğrulama | Durum |
| :--- | :--- | :--- | :--- |
| REQ-01, REQ-02 | `accounts.User`, `accounts.AcademicProfile`, `MeView` | `TC-02` (`test_register_login_me_and_password_change`) | Doğrulandı |
| REQ-03, REQ-05 | `ResearcherViewSet`, `is_public` filtresi | `TC-03` (`test_public_researchers_and_privacy_isolation`) | Doğrulandı |
| REQ-04, REQ-07 | `BaseActivityViewSet`, `DashboardSummaryView` | `TC-04` (`test_all_eight_activity_categories_crud_and_ownership`) | Doğrulandı |
| REQ-06 | `ResearchGroupViewSet`, `manage_members`, `GroupManageModal` | `TC-05` (`test_research_group_crud_and_member_management`) | Doğrulandı |
| REQ-08 | `UnifiedSearchView`, `ResearcherViewSet.filter_options` | `TC-01`, `TC-07` (`test_health_and_dynamic_filters`, `test_unified_search_and_year_filter`) | Doğrulandı |
| REQ-09 | `Pagination.jsx`, `ResearcherProfilePage.jsx` (Print/BibTeX) | `vite build` + arayüz doğrulaması | Doğrulandı |
| REQ-10 | `IsDepartmentAdmin`, `AdminUserViewSet` | `TC-06` (`test_admin_user_management_permissions`) | Doğrulandı |
| REQ-11, REQ-12 | `settings.py` SSL/Schema, `entrypoint.sh`, `generate_schema_sql.py`, `seed_data.py` | DBA SQL regex taraması + `seed_data` kontrolü | Doğrulandı |
| REQ-13 | `BaseActivity.reference_url`, `verification_status`, `AdminVerificationQueueView`, `verify_record` | `TC-10` (`test_activity_verification_workflow`) | Doğrulandı |
| REQ-14 | `RegisterSerializer` (`is_active=False`), `CustomTokenObtainPairSerializer`, `AdminUserViewSet` | `TC-02` (`test_register_login_me_and_password_change`) | Doğrulandı |
| REQ-15 | `LoginPage.jsx`, `create_admin.py`, `.dockerignore`, Nginx güvenlik başlıkları | `TC-11` (`test_create_admin_command_isolates_admin_from_public_directory`) + `vite build` | Doğrulandı |
