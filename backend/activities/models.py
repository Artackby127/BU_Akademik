from django.conf import settings
from django.db import models

from groups.models import ResearchGroup


class BaseActivity(models.Model):
    """Tüm akademik faaliyet kategorileri için ortak temel alanlar."""

    class VerificationStatus(models.TextChoices):
        DECLARED = "Beyan Edildi", "Beyan Edildi"
        VERIFIED = "Doğrulandı", "Doğrulandı"
        NEEDS_CORRECTION = "Düzeltme Gerekli", "Düzeltme Gerekli"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        verbose_name="Akademisyen",
    )
    reference_url = models.URLField("Doğrulama / Kaynak Bağlantısı", blank=True)
    verification_status = models.CharField(
        "Doğrulama Durumu",
        max_length=30,
        choices=VerificationStatus.choices,
        default=VerificationStatus.DECLARED,
    )
    verification_note = models.CharField("Yönetici Notu", max_length=300, blank=True)
    is_public = models.BooleanField("Herkese Açık", default=True)
    created_at = models.DateTimeField("Oluşturulma Tarihi", auto_now_add=True)
    updated_at = models.DateTimeField("Güncellenme Tarihi", auto_now=True)

    class Meta:
        abstract = True


class Publication(BaseActivity):
    """1. Yayınlar: Makale, bildiri, kitap ve kitap bölümü kayıtları."""

    class PublicationType(models.TextChoices):
        ARTICLE = "Makale", "Makale"
        CONFERENCE = "Bildiri", "Bildiri"
        BOOK = "Kitap", "Kitap"
        BOOK_CHAPTER = "Kitap Bölümü", "Kitap Bölümü"
        PREPRINT = "Ön Baskı", "Ön Baskı"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="publications",
        verbose_name="Akademisyen",
    )
    research_group = models.ForeignKey(
        ResearchGroup,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="publications",
        verbose_name="Araştırma Grubu",
    )
    title = models.CharField("Yayın Başlığı", max_length=350)
    publication_type = models.CharField(
        "Yayın Türü",
        max_length=40,
        choices=PublicationType.choices,
        default=PublicationType.ARTICLE,
    )
    authors = models.CharField("Yazarlar", max_length=500)
    venue = models.CharField("Dergi / Konferans / Yayınevi", max_length=300)
    year = models.PositiveIntegerField("Yıl")
    volume_issue_pages = models.CharField("Cilt / Sayı / Sayfa", max_length=120, blank=True)
    doi = models.CharField("DOI", max_length=150, blank=True)
    index_type = models.CharField("İndeks (SCI-E, SSCI, Scopus, TR Dizin vb.)", max_length=100, blank=True)
    citation_count = models.PositiveIntegerField("Atıf Sayısı", default=0)
    url = models.URLField("Yayın Bağlantısı", blank=True)
    abstract = models.TextField("Özet", blank=True)

    class Meta:
        verbose_name = "Yayın"
        verbose_name_plural = "Yayınlar"
        ordering = ["-year", "-created_at"]

    def __str__(self) -> str:
        return f"{self.title} ({self.year})"


class Project(BaseActivity):
    """2. Projeler: Yürütülen veya katılım sağlanan araştırma projeleri."""

    class Status(models.TextChoices):
        ONGOING = "Devam Ediyor", "Devam Ediyor"
        COMPLETED = "Tamamlandı", "Tamamlandı"
        PLANNED = "Başvuru / Planlama", "Başvuru / Planlama"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects",
        verbose_name="Akademisyen",
    )
    research_group = models.ForeignKey(
        ResearchGroup,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="projects",
        verbose_name="Araştırma Grubu",
    )
    title = models.CharField("Proje Başlığı", max_length=350)
    project_code = models.CharField("Proje Kodu", max_length=100, blank=True)
    funding_agency = models.CharField("Destekleyen Kurum (TÜBİTAK, AB, BAP vb.)", max_length=200)
    role = models.CharField("Projedeki Görev", max_length=120, default="Yürütücü")
    start_date = models.DateField("Başlangıç Tarihi", null=True, blank=True)
    end_date = models.DateField("Bitiş Tarihi", null=True, blank=True)
    status = models.CharField("Durum", max_length=40, choices=Status.choices, default=Status.ONGOING)
    budget = models.CharField("Bütçe", max_length=100, blank=True)
    summary = models.TextField("Proje Özeti", blank=True)

    class Meta:
        verbose_name = "Proje"
        verbose_name_plural = "Projeler"
        ordering = ["-start_date", "-created_at"]

    def __str__(self) -> str:
        return self.title


class Thesis(BaseActivity):
    """3. Tezler: Yönetilen lisansüstü tez çalışmaları."""

    class Level(models.TextChoices):
        MASTER = "Yüksek Lisans", "Yüksek Lisans"
        PHD = "Doktora", "Doktora"

    class Status(models.TextChoices):
        ONGOING = "Devam Ediyor", "Devam Ediyor"
        COMPLETED = "Tamamlandı", "Tamamlandı"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="theses",
        verbose_name="Danışman",
    )
    title = models.CharField("Tez Başlığı", max_length=350)
    student_name = models.CharField("Öğrenci Adı Soyadı", max_length=150)
    level = models.CharField("Düzey", max_length=40, choices=Level.choices, default=Level.MASTER)
    institute = models.CharField("Enstitü / Anabilim Dalı", max_length=200, default="Fen Bilimleri Enstitüsü")
    year = models.PositiveIntegerField("Yıl")
    status = models.CharField("Durum", max_length=40, choices=Status.choices, default=Status.COMPLETED)
    summary = models.TextField("Tez Özeti", blank=True)

    class Meta:
        verbose_name = "Tez"
        verbose_name_plural = "Tezler"
        ordering = ["-year", "-created_at"]

    def __str__(self) -> str:
        return f"{self.title} ({self.student_name})"


class Patent(BaseActivity):
    """4. Patentler: Ulusal ve uluslararası patent başvuruları ve tesciller."""

    class PatentType(models.TextChoices):
        NATIONAL = "Ulusal Patent", "Ulusal Patent"
        INTERNATIONAL = "Uluslararası Patent (PCT/EPO)", "Uluslararası Patent (PCT/EPO)"
        UTILITY_MODEL = "Faydalı Model", "Faydalı Model"

    class Status(models.TextChoices):
        APPLIED = "Başvuru", "Başvuru"
        EXAMINING = "İnceleme Aşamasında", "İnceleme Aşamasında"
        GRANTED = "Tescilli", "Tescilli"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="patents",
        verbose_name="Buluş Sahibi",
    )
    title = models.CharField("Patent Başlığı", max_length=350)
    application_number = models.CharField("Başvuru / Tescil Numarası", max_length=120, blank=True)
    patent_type = models.CharField("Patent Türü", max_length=60, choices=PatentType.choices, default=PatentType.NATIONAL)
    status = models.CharField("Durum", max_length=40, choices=Status.choices, default=Status.APPLIED)
    application_date = models.DateField("Başvuru Tarihi", null=True, blank=True)
    grant_date = models.DateField("Tescil Tarihi", null=True, blank=True)
    summary = models.TextField("Buluş Özeti", blank=True)

    class Meta:
        verbose_name = "Patent"
        verbose_name_plural = "Patentler"
        ordering = ["-application_date", "-created_at"]

    def __str__(self) -> str:
        return self.title


class Award(BaseActivity):
    """5. Ödüller: Alınan akademik ödüller, teşvikler ve burslar."""

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="awards",
        verbose_name="Akademisyen",
    )
    title = models.CharField("Ödül Adı", max_length=300)
    institution = models.CharField("Veren Kurum / Kuruluş", max_length=200)
    year = models.PositiveIntegerField("Yıl")
    category = models.CharField("Kategori", max_length=120, blank=True, default="Bilim ve Araştırma Ödülü")
    description = models.TextField("Açıklama", blank=True)

    class Meta:
        verbose_name = "Ödül"
        verbose_name_plural = "Ödüller"
        ordering = ["-year", "-created_at"]

    def __str__(self) -> str:
        return f"{self.title} ({self.year})"


class Course(BaseActivity):
    """6. Dersler: Verilen ön lisans, lisans ve lisansüstü dersler."""

    class Level(models.TextChoices):
        ASSOCIATE = "Ön Lisans", "Ön Lisans"
        UNDERGRADUATE = "Lisans", "Lisans"
        GRADUATE = "Yüksek Lisans", "Yüksek Lisans"
        PHD = "Doktora", "Doktora"

    class Semester(models.TextChoices):
        FALL = "Güz", "Güz"
        SPRING = "Bahar", "Bahar"
        SUMMER = "Yaz", "Yaz"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="courses",
        verbose_name="Öğretim Elemanı",
    )
    code = models.CharField("Ders Kodu", max_length=40)
    title = models.CharField("Ders Adı", max_length=250)
    level = models.CharField("Düzey", max_length=40, choices=Level.choices, default=Level.UNDERGRADUATE)
    semester = models.CharField("Dönem", max_length=30, choices=Semester.choices, default=Semester.FALL)
    academic_year = models.PositiveIntegerField("Akademik Yıl")
    ects = models.PositiveSmallIntegerField("AKTS", default=5)
    syllabus_summary = models.TextField("Ders İçeriği Özeti", blank=True)

    class Meta:
        verbose_name = "Ders"
        verbose_name_plural = "Dersler"
        ordering = ["-academic_year", "code"]

    def __str__(self) -> str:
        return f"{self.code} - {self.title}"


class ScientificEvent(BaseActivity):
    """7. Etkinlikler: Kongre, sempozyum, çalıştay ve davetli konuşma katılımları."""

    class EventType(models.TextChoices):
        CONFERENCE = "Konferans / Kongre", "Konferans / Kongre"
        SYMPOSIUM = "Sempozyum", "Sempozyum"
        WORKSHOP = "Çalıştay", "Çalıştay"
        PANEL = "Panel / Seminer", "Panel / Seminer"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="events",
        verbose_name="Akademisyen",
    )
    title = models.CharField("Etkinlik Adı", max_length=300)
    event_type = models.CharField("Etkinlik Türü", max_length=60, choices=EventType.choices, default=EventType.CONFERENCE)
    role = models.CharField("Katılım Rolü (Davetli Konuşmacı, Düzenleyici vb.)", max_length=120, default="Konuşmacı")
    location = models.CharField("Konum (Şehir / Ülke / Çevrimiçi)", max_length=150, blank=True)
    event_date = models.DateField("Etkinlik Tarihi", null=True, blank=True)
    description = models.TextField("Açıklama", blank=True)

    class Meta:
        db_table = "activities_scientific_event"
        verbose_name = "Bilimsel Etkinlik"
        verbose_name_plural = "Bilimsel Etkinlikler"
        ordering = ["-event_date", "-created_at"]

    def __str__(self) -> str:
        return self.title


class Membership(BaseActivity):
    """8. Üyelikler: Bilimsel kurul, editörlük ve mesleki kuruluş üyelikleri."""

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="memberships",
        verbose_name="Akademisyen",
    )
    organization = models.CharField("Kuruluş / Kurul / Dergi Adı", max_length=250)
    role = models.CharField("Görev / Üyelik Türü", max_length=120, default="Üye")
    start_year = models.PositiveIntegerField("Başlangıç Yılı")
    end_year = models.PositiveIntegerField("Bitiş Yılı", null=True, blank=True)
    is_current = models.BooleanField("Devam Ediyor", default=True)
    description = models.TextField("Açıklama", blank=True)

    class Meta:
        verbose_name = "Üyelik"
        verbose_name_plural = "Üyelikler"
        ordering = ["-is_current", "-start_year"]

    def __str__(self) -> str:
        return f"{self.organization} ({self.role})"
