# ENG.6, ENG.7, ENG.8 & SUP.2 — Test Stratejisi, Senaryoları ve Doğrulama Raporu

**Proje:** BU Akademik Veri Toplama ve Yönetim Sistemi (Ekip 02)  
**Standart:** ISO/IEC 15504 (SPICE) — ENG.6 / ENG.7 / ENG.8 / SUP.2

---

## 1. Test Stratejisi

- **Birim & API Testleri (ENG.6 / ENG.7):** Django `APITestCase` kullanılarak model doğrulama, JWT kimlik doğrulama, rol/sahiplik izinleri (`401`/`403`), 8 faaliyet CRUD işlemleri ve grup üye yönetimi izole test veritabanında çalıştırılır.
- **Regresyon Testi (ENG.7):** Model, serializer veya yetki değişikliklerinden sonra tüm test paketi (`manage.py test activities accounts groups`) ve frontend üretim derlemesi (`vite build`) yeniden çalıştırılır.
- **Ürün / Doğrulama Testi (ENG.8 / SUP.2):** Sistem kontrolü (`manage.py check`), `generate_schema_sql.py` DBA yasaklı SQL taraması ve Docker `--network host` sağlık kontrolü (`/api/health/`) doğrulanır.

---

## 2. Test Senaryoları ve Sonuç Kaydı

| Test ID | İlgili Gereksinim | Test Adımları ve Beklenen Sonuç | Uygulayan / Ortam | Durum |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | REQ-08, REQ-11 | `/api/health/` HTTP 200 ve `status=ok` döner; `/api/researchers/filters/` dinamik bölüm ve unvan listesini döner. | `test_health_and_dynamic_filters` | **Başarılı** |
| **TC-02** | REQ-01, REQ-02, REQ-14 | Yeni akademisyen kaydı `pending_approval=True` döner; yönetici onayı olmadan giriş reddedilir (`400`); yönetici onayladıktan sonra JWT giriş, `/api/auth/me/` güncelleme ve şifre değişimi başarılı olur. | `test_register_login_me_and_password_change` | **Başarılı** |
| **TC-03** | REQ-03, REQ-05 | `is_public=False` olan yayın ve profil anonim araştırmacı profilinden/dizininden gizlenir. | `test_public_researchers_and_privacy_isolation` | **Başarılı** |
| **TC-04** | REQ-04, REQ-07 | 8 faaliyet kategorisinin tamamında `POST/PATCH` başarılı olur, `/api/dashboard/summary/` sayıları doğrular, başka kullanıcının kaydını silme `403` döner. | `test_all_eight_activity_categories_crud_and_ownership` | **Başarılı** |
| **TC-05** | REQ-06 | Yetkisiz kullanıcı gruba üye ekleyemez (`403`); grup lideri üye ekleyip çıkarabilir (`201`/`204`) ve grubu güncelleyebilir. | `test_research_group_crud_and_member_management` | **Başarılı** |
| **TC-06** | REQ-10 | Normal akademisyen `/api/auth/admin/users/` ucuna erişemez (`403`); yönetici kullanıcı rolü ve aktiflik durumunu günceller. | `test_admin_user_management_permissions` | **Başarılı** |
| **TC-07** | REQ-08 | `/api/search/?q=...&year=...` kategori ve yıl filtresi doğru kayıtları döndürür. | `test_unified_search_and_year_filter` | **Başarılı** |
| **TC-08** | REQ-11 | `generate_schema_sql.py` ile üretilen DDL çıktısı kelime sınırı regex'i ile taranır; `GRANT`, `REVOKE`, `CREATE EXTENSION`, `SET ROLE`, `SET search_path`, `public.`, `DROP`, `TRUNCATE` içermez. | `generate_schema_sql.py` + regex doğrulama | **Başarılı** |
| **TC-09** | REQ-09 | `frontend` üretim derlemesi (`vite build`) hatasız tamamlanır ve `dist/` paketi üretilir. | `npm.cmd run build` | **Başarılı** |
| **TC-10** | REQ-13 | Akademisyen kendi kaydını doğrulayamaz (`403`); yönetici `/api/admin/verifications/` kuyruğunu görüntüler ve `/verify/` ucuyla `"Doğrulandı"` / not ekler. | `test_activity_verification_workflow` | **Başarılı** |
| **TC-11** | REQ-15 | `create_admin` komutu `is_staff=True`, `is_superuser=True` ve `profile.is_public=False` olan yönetici hesabı oluşturur. | `test_create_admin_command_isolates_admin_from_public_directory` | **Başarılı** |

---

## 3. Son Test Yürütme Özeti

- **Django Check & Test Suite:** `9/9` test senaryosu hatasız geçmiştir.
- **DBA SQL Tarama Kontrolü:** `forbidden_regex_hits = []` (0 ihlal).
- **Frontend Production Build:** `vite build` hatasız tamamlanmıştır.
