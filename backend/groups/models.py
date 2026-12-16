from django.conf import settings
from django.db import models
from django.utils.text import slugify


class ResearchGroup(models.Model):
    """Bölüm bünyesindeki laboratuvar ve çalışma grupları."""

    name = models.CharField("Grup Adı", max_length=200)
    slug = models.SlugField("Kısa Bağlantı", max_length=220, unique=True, blank=True)
    short_code = models.CharField("Kısa Kod", max_length=32, blank=True)
    department = models.CharField("Bölüm", max_length=150, default="Yazılım Mühendisliği")
    description = models.TextField("Tanım ve Amaç")
    research_topics = models.TextField(
        "Çalışma Alanları",
        blank=True,
        help_text="Virgülle ayrılmış odak alanları",
    )
    founded_year = models.PositiveIntegerField("Kuruluş Yılı", null=True, blank=True)
    website_url = models.URLField("Web Sitesi", blank=True)
    contact_email = models.EmailField("İletişim E-postası", blank=True)
    is_active = models.BooleanField("Aktif", default=True)
    created_at = models.DateTimeField("Oluşturulma Tarihi", auto_now_add=True)

    class Meta:
        db_table = "groups_research_group"
        verbose_name = "Araştırma Grubu"
        verbose_name_plural = "Araştırma Grupları"
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name) or "research-group"
            slug = base_slug
            counter = 1
            while ResearchGroup.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.short_code} - {self.name}" if self.short_code else self.name


class ResearchGroupMember(models.Model):
    """Araştırma grubuna üye akademisyen ilişkisi."""

    class MemberRole(models.TextChoices):
        LEADER = "Grup Lideri", "Grup Lideri"
        CO_LEADER = "Eş Lider", "Eş Lider"
        RESEARCHER = "Araştırmacı", "Araştırmacı"
        ADVISOR = "Danışman", "Danışman"

    group = models.ForeignKey(
        ResearchGroup,
        on_delete=models.CASCADE,
        related_name="memberships",
        verbose_name="Araştırma Grubu",
    )
    researcher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="group_memberships",
        verbose_name="Araştırmacı",
    )
    role = models.CharField(
        "Grup Görevi",
        max_length=40,
        choices=MemberRole.choices,
        default=MemberRole.RESEARCHER,
    )
    joined_date = models.DateField("Katılım Tarihi", null=True, blank=True)

    class Meta:
        db_table = "groups_research_group_member"
        verbose_name = "Grup Üyesi"
        verbose_name_plural = "Grup Üyeleri"
        unique_together = ("group", "researcher")
        ordering = ["role", "researcher__first_name"]

    def __str__(self) -> str:
        return f"{self.researcher.full_name_display} ({self.group.name})"
