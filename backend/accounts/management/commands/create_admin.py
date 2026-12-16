import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from accounts.models import AcademicProfile

User = get_user_model()


class Command(BaseCommand):
    help = "Ortam değişkenlerinden veya parametrelerden güvenli sistem yöneticisi (admin) hesabı oluşturur."

    def add_arguments(self, parser):
        parser.add_argument("--username", default=os.environ.get("ADMIN_USERNAME", ""))
        parser.add_argument("--email", default=os.environ.get("ADMIN_EMAIL", ""))
        parser.add_argument("--password", default=os.environ.get("ADMIN_PASSWORD", ""))
        parser.add_argument("--first-name", default=os.environ.get("ADMIN_FIRST_NAME", "Sistem"))
        parser.add_argument("--last-name", default=os.environ.get("ADMIN_LAST_NAME", "Yöneticisi"))

    def handle(self, *args, **options):
        username = options["username"].strip()
        email = options["email"].strip()
        password = options["password"]

        if not username or not email or not password:
            raise CommandError(
                "ADMIN_USERNAME, ADMIN_EMAIL ve ADMIN_PASSWORD ortam değişkenleri (veya --username/--email/--password) zorunludur."
            )

        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                "email": email,
                "first_name": options["first_name"],
                "last_name": options["last_name"],
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        if not created:
            user.email = email
            user.role = User.Role.ADMIN
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True
        user.set_password(password)
        user.save()

        profile, _ = AcademicProfile.objects.get_or_create(user=user)
        profile.title = "Bölüm Yöneticisi"
        profile.is_public = False
        profile.save()

        action_word = "oluşturuldu" if created else "güncellendi"
        self.stdout.write(self.style.SUCCESS(f"Yönetici hesabı ({username}) başarıyla {action_word}."))
