from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver


class User(AbstractUser):
    """Özel kullanıcı modeli: Akademisyen ve Bölüm Yöneticisi rollerini destekler."""

    class Role(models.TextChoices):
        ACADEMIC = "academic", "Akademisyen"
        ADMIN = "admin", "Bölüm Yöneticisi"

    password = models.CharField("Parola", max_length=128, db_column="password_hash")
    email = models.EmailField("E-posta", unique=True)
    role = models.CharField(
        "Rol",
        max_length=20,
        choices=Role.choices,
        default=Role.ACADEMIC,
    )

    class Meta:
        verbose_name = "Kullanıcı"
        verbose_name_plural = "Kullanıcılar"
        ordering = ["first_name", "last_name", "username"]

    @property
    def full_name_display(self) -> str:
        full = f"{self.first_name} {self.last_name}".strip()
        return full or self.username


class AcademicProfile(models.Model):
    """Akademisyene ait unvan, bölüm, iletişim ve dış bağlantı profili."""

    TITLE_CHOICES = [
        ("Prof. Dr.", "Prof. Dr."),
        ("Doç. Dr.", "Doç. Dr."),
        ("Dr. Öğr. Üyesi", "Dr. Öğr. Üyesi"),
        ("Öğr. Gör. Dr.", "Öğr. Gör. Dr."),
        ("Öğr. Gör.", "Öğr. Gör."),
        ("Arş. Gör. Dr.", "Arş. Gör. Dr."),
        ("Arş. Gör.", "Arş. Gör."),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
        verbose_name="Kullanıcı",
    )
    title = models.CharField("Unvan", max_length=64, blank=True, default="Dr. Öğr. Üyesi")
    department = models.CharField("Bölüm", max_length=150, blank=True, default="Yazılım Mühendisliği")
    faculty = models.CharField("Fakülte", max_length=150, blank=True, default="Mühendislik ve Doğa Bilimleri Fakültesi")
    research_areas = models.TextField(
        "Çalışma Alanları",
        blank=True,
        help_text="Virgülle ayrılmış araştırma konuları",
    )
    bio = models.TextField("Biyografi", blank=True, db_column="biography")
    office_location = models.CharField("Ofis", max_length=120, blank=True)
    phone = models.CharField("Telefon", max_length=40, blank=True)
    orcid_id = models.CharField("ORCID ID", max_length=64, blank=True)
    scholar_url = models.URLField("Google Scholar Bağlantısı", blank=True)
    yoksis_url = models.URLField("YÖK Akademik Bağlantısı", blank=True)
    website_url = models.URLField("Kişisel Web Sitesi", blank=True)
    avatar_url = models.URLField("Profil Fotoğrafı URL", blank=True)
    is_public = models.BooleanField("Herkese Açık Profil", default=True)
    updated_at = models.DateTimeField("Güncellenme Tarihi", auto_now=True)

    class Meta:
        db_table = "accounts_academic_profile"
        verbose_name = "Akademik Profil"
        verbose_name_plural = "Akademik Profiller"

    def __str__(self) -> str:
        return f"{self.title} {self.user.full_name_display}".strip()


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """Yeni kullanıcı oluşturulduğunda otomatik akademik profil kaydı açar."""
    if created:
        AcademicProfile.objects.get_or_create(user=instance)
