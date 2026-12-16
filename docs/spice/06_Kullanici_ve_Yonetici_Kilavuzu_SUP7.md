# SUP.7 — Kullanıcı ve Yönetici Kılavuzu

**Proje:** BU Akademik Veri Toplama ve Yönetim Sistemi (Ekip 02)

---

## 1. Ziyaretçi ve Öğrenci İşlevleri

1. **Ana Sayfa (`/`):** Kurum geneli yayın, proje, tez, patent ve araştırmacı istatistiklerini ve öne çıkan kayıtları sunar; üst arama alanı üzerinden birleşik arama başlatılabilir.
2. **Araştırmacı Dizini (`/researchers`):** Akademisyenler isim, çalışma alanı, unvan ve dinamik bölüm filtreleriyle listelenir; sonuçlar sayfalanmış yapıda sunulur.
3. **Açık Araştırmacı Profili (`/researchers/:id`):** Akademisyenin iletişim bilgileri, ORCID/Google Scholar bağlantıları, üye olduğu gruplar ve 8 kategorideki herkese açık faaliyetleri görüntülenir.
   - **Özgeçmiş Yazdır / PDF:** Yazıcı dostu `@media print` biçimiyle özgeçmiş çıktısı alınır.
   - **BibTeX İndir:** Akademisyenin herkese açık yayınları `.bib` dosyası olarak dışa aktarılır.
4. **Araştırma Grupları (`/groups` ve `/groups/:slug`):** Bölüm laboratuvarları, grup üyeleri ve ortak yayın/projeler tek sayfa vitrin üzerinde sunulur.
5. **Birleşik Arama (`/search`):** Araştırmacılar, gruplar ve 8 faaliyet kategorisi arasında anahtar kelime, kategori ve yıl filtreleriyle arama yapılır.

---

## 2. Akademisyen Kontrol Paneli İşlevleri

1. **Giriş ve Kayıt (`/login`, `/register`):** Yetkilendirilmiş akademisyenler JWT kimlik doğrulama ile oturum açar. `/register` üzerinden alınan yeni kayıt başvuruları bölüm yöneticisi onayının ardından aktifleşir.
2. **Özet Kontrol Paneli:** 8 kategorideki kişisel kayıt sayıları, toplam atıf sayısı ve yıllara göre yayın dağılımı grafiği görüntülenir.
3. **8 Faaliyet Kategorisi Yönetimi:** Sol menüdeki kategoriler (*Yayınlar, Projeler, Tezler, Patentler, Ödüller, Dersler, Etkinlikler, Üyelikler*) üzerinden kayıt ekleme, düzenleme, silme, kategori içi arama ve sayfalama işlemleri gerçekleştirilir.
   - **Görünürlük Kontrolü:** Kayıtların herkese açık profilde gösterilmesi veya taslak/gizli durumda tutulması `is_public` seçeneğiyle belirlenir.
   - **Doğrulama Bağlantısı:** Her kayda haricî kanıt/kaynak adresi (`reference_url`) eklenebilir.
4. **Araştırma Grupları Yönetimi:** Yeni çalışma grubu oluşturulabilir; grup lideri ve yöneticiler *"Üyeleri & Grubu Yönet"* penceresinden gruba akademisyen ekleyip çıkarabilir ve grup bilgilerini güncelleyebilir.
5. **Profil ve Şifre Yönetimi:** Kişisel/iletişim bilgileri, profil görünürlüğü (`is_public`) ve hesap şifresi güncellenebilir.

---

## 3. Bölüm Yöneticisi (`admin`) İşlevleri

Yönetici yetkisine sahip hesapların kontrol panelinde ek iki yönetim ekranı bulunur:
- **Yönetici: Kayıt Doğrulama:** Akademisyenlerin girdiği faaliyetler ve DOI / proje kodu / doğrulama bağlantıları incelenerek **"Doğrula"** (*Kurum Doğrulamalı* rozeti) veya açıklama notuyla **"Düzeltme İste"** işlemi uygulanır.
- **Yönetici: Kullanıcılar:** Kayıtlı kullanıcı hesapları listelenir; rol ataması (`Akademisyen` / `Bölüm Yöneticisi`) ve yeni kayıt onayı / hesap aktifliği (`Onayla / Aktifleştir`, `Pasife Al`) yönetilir.
