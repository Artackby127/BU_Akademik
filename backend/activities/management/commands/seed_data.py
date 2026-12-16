import os
from datetime import date
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import AcademicProfile
from activities.models import (
    Award,
    Course,
    Membership,
    Patent,
    Project,
    Publication,
    ScientificEvent,
    Thesis,
)
from groups.models import ResearchGroup, ResearchGroupMember

User = get_user_model()


class Command(BaseCommand):
    help = "Akademik Veri Yönetim Sistemi için KVKK uyumlu kurgusal vitrin verisi yükler."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Mevcut vitrin verilerini temizleyip sıfırdan oluşturur (superuser korunur).",
        )
        parser.add_argument(
            "--password",
            default=os.environ.get("SEED_USER_PASSWORD", ""),
            help="Örnek akademisyen hesaplarına atanacak şifre (boş bırakılırsa şifreli giriş kapalı olur).",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options["reset"]:
            Publication.objects.all().delete()
            Project.objects.all().delete()
            Thesis.objects.all().delete()
            Patent.objects.all().delete()
            Award.objects.all().delete()
            Course.objects.all().delete()
            ScientificEvent.objects.all().delete()
            Membership.objects.all().delete()
            ResearchGroupMember.objects.all().delete()
            ResearchGroup.objects.all().delete()
            User.objects.filter(is_superuser=False).delete()

        if User.objects.filter(username="deniz.ornek").exists() and not options["reset"]:
            self.stdout.write(self.style.WARNING("Vitrin verileri zaten yüklü. Yenilemek için --reset kullanın."))
            return

        seed_password = options["password"].strip()

        # Kurgusal vitrin akademisyenleri (KVKK uyumlu; admin yetkisi verilmez)
        academics_data = [
            {
                "username": "deniz.ornek",
                "email": "deniz.ornek@akademik.example.edu.tr",
                "first_name": "Deniz",
                "last_name": "Örnek",
                "profile": {
                    "title": "Dr. Öğr. Üyesi",
                    "department": "Yazılım Mühendisliği",
                    "faculty": "Mühendislik ve Doğa Bilimleri Fakültesi",
                    "research_areas": "Yazılım Mimarisi, Dağıtık Sistemler, Bulut Bilişim, Akademik Bilgi Sistemleri",
                    "bio": "Dağıtık sistemler, mikroservis mimarileri ve ölçeklenebilir kurumsal bilgi sistemleri üzerine araştırmalar yürütmektedir.",
                    "office_location": "Mühendislik Fakültesi B-304",
                    "phone": "+90 212 000 0101",
                    "orcid_id": "0000-0000-0000-0001",
                    "scholar_url": "https://scholar.google.com/",
                    "yoksis_url": "https://akademik.yok.gov.tr/",
                },
            },
            {
                "username": "umut.aktas",
                "email": "umut.aktas@akademik.example.edu.tr",
                "first_name": "Umut",
                "last_name": "Aktaş",
                "profile": {
                    "title": "Prof. Dr.",
                    "department": "Yazılım Mühendisliği",
                    "faculty": "Mühendislik ve Doğa Bilimleri Fakültesi",
                    "research_areas": "Doğal Dil İşleme, Büyük Dil Modelleri, Bilgi Çıkarımı, Makine Öğrenmesi",
                    "bio": "Türkçe doğal dil işleme, bilimsel metin madenciliği ve üretken yapay zeka uygulamaları üzerine çalışmaktadır.",
                    "office_location": "Mühendislik Fakültesi B-312",
                    "phone": "+90 212 000 0102",
                    "orcid_id": "0000-0000-0000-0002",
                },
            },
            {
                "username": "baris.yildirim",
                "email": "baris.yildirim@akademik.example.edu.tr",
                "first_name": "Barış",
                "last_name": "Yıldırım",
                "profile": {
                    "title": "Doç. Dr.",
                    "department": "Bilgisayar Mühendisliği",
                    "faculty": "Mühendislik ve Doğa Bilimleri Fakültesi",
                    "research_areas": "Siber Güvenlik, Ağ Güvenliği, Blokzincir, Kriptografi",
                    "bio": "Kritik altyapı güvenliği, sıfır güven mimarileri ve dağıtık kimlik doğrulama protokolleri alanında araştırmalar yapmaktadır.",
                    "office_location": "Mühendislik Fakültesi A-208",
                    "phone": "+90 212 000 0103",
                    "orcid_id": "0000-0000-0000-0003",
                },
            },
            {
                "username": "ece.karahan",
                "email": "ece.karahan@akademik.example.edu.tr",
                "first_name": "Ece",
                "last_name": "Karahan",
                "profile": {
                    "title": "Dr. Öğr. Üyesi",
                    "department": "Yazılım Mühendisliği",
                    "faculty": "Mühendislik ve Doğa Bilimleri Fakültesi",
                    "research_areas": "İnsan-Bilgisayar Etkileşimi, Kullanıcı Deneyimi, Veri Görselleştirme, Erişilebilirlik",
                    "bio": "Bilimsel veri arayüzleri, karar destek panelleri ve erişilebilir web uygulamaları tasarlamaktadır.",
                    "office_location": "Mühendislik Fakültesi B-210",
                    "phone": "+90 212 000 0104",
                    "orcid_id": "0000-0000-0000-0004",
                },
            },
        ]

        users = {}
        for item in academics_data:
            profile_data = item.pop("profile")
            user, created = User.objects.get_or_create(
                username=item["username"],
                defaults={
                    "email": item["email"],
                    "first_name": item["first_name"],
                    "last_name": item["last_name"],
                    "role": User.Role.ACADEMIC,
                    "is_staff": False,
                },
            )
            if created:
                if seed_password:
                    user.set_password(seed_password)
                else:
                    user.set_unusable_password()
                user.save()
            profile, _ = AcademicProfile.objects.get_or_create(user=user)
            for k, v in profile_data.items():
                setattr(profile, k, v)
            profile.save()
            users[item["username"]] = user

        # Araştırma Grupları
        grp_ai, _ = ResearchGroup.objects.get_or_create(
            slug="akilli-yazilim-ve-veri-bilimi-lab",
            defaults={
                "name": "Akıllı Yazılım Sistemleri ve Veri Bilimi Laboratuvarı",
                "short_code": "ASY-LAB",
                "department": "Yazılım Mühendisliği",
                "description": "Yazılım mühendisliği süreçlerini yapay zeka, doğal dil işleme ve ölçeklenebilir veri mimarileri ile birleştiren araştırma grubu.",
                "research_topics": "Büyük Dil Modelleri, Yazılım Analitiği, Bilgi Grafları, Mikroservis Mimarileri",
                "founded_year": 2021,
                "contact_email": "asylab@akademik.example.edu.tr",
            },
        )
        grp_sec, _ = ResearchGroup.objects.get_or_create(
            slug="siber-guvenlik-ve-dagitik-sistemler",
            defaults={
                "name": "Siber Güvenlik ve Dağıtık Sistemler Araştırma Grubu",
                "short_code": "SGDS-LAB",
                "department": "Bilgisayar Mühendisliği",
                "description": "Güvenli bulut bilişim, blokzincir tabanlı doğrulama ve yüksek erişilebilirlikli dağıtık sistemler üzerine çalışmalar yürütür.",
                "research_topics": "Sıfır Güven Mimarisi, Blokzincir, Konteyner Güvenliği, Dağıtık Konsensüs",
                "founded_year": 2020,
                "contact_email": "sgds@akademik.example.edu.tr",
            },
        )

        memberships = [
            (grp_ai, users["umut.aktas"], ResearchGroupMember.MemberRole.LEADER, date(2021, 9, 15)),
            (grp_ai, users["deniz.ornek"], ResearchGroupMember.MemberRole.CO_LEADER, date(2021, 10, 1)),
            (grp_ai, users["ece.karahan"], ResearchGroupMember.MemberRole.RESEARCHER, date(2022, 2, 10)),
            (grp_sec, users["baris.yildirim"], ResearchGroupMember.MemberRole.LEADER, date(2020, 3, 1)),
            (grp_sec, users["deniz.ornek"], ResearchGroupMember.MemberRole.RESEARCHER, date(2022, 5, 20)),
        ]
        for grp, res, role, jdate in memberships:
            ResearchGroupMember.objects.get_or_create(
                group=grp,
                researcher=res,
                defaults={"role": role, "joined_date": jdate},
            )

        # Yayınlar
        publications = [
            {
                "owner": users["deniz.ornek"],
                "research_group": grp_ai,
                "title": "Microservice-Oriented Academic Data Governance: Architecture and Empirical Evaluation",
                "publication_type": Publication.PublicationType.ARTICLE,
                "authors": "D. Örnek, U. Aktaş, E. Karahan",
                "venue": "Journal of Systems and Software",
                "year": 2025,
                "volume_issue_pages": "Vol. 218, pp. 112-129",
                "doi": "10.1016/j.jss.2025.00001",
                "index_type": "SCI-E",
                "citation_count": 18,
                "reference_url": "https://doi.org/10.1016/j.jss.2025.00001",
                "verification_status": Publication.VerificationStatus.VERIFIED,
                "abstract": "Üniversitelerde dağınık akademik çıktıların merkezi bir mimaride yönetilmesi için mikroservis tabanlı referans mimari önerilmiştir.",
            },
            {
                "owner": users["deniz.ornek"],
                "research_group": grp_sec,
                "title": "Fault-Tolerant Container Orchestration in Hybrid University Clouds",
                "publication_type": Publication.PublicationType.CONFERENCE,
                "authors": "D. Örnek, B. Yıldırım",
                "venue": "International Conference on Cloud Engineering",
                "year": 2024,
                "volume_issue_pages": "pp. 45-53",
                "doi": "10.1109/IC2E.2024.00002",
                "index_type": "Scopus",
                "citation_count": 11,
                "abstract": "Hibrit bulut ortamlarında konteyner tabanlı akademik uygulamalar için hata toleranslı orkestrasyon stratejileri incelenmiştir.",
            },
            {
                "owner": users["umut.aktas"],
                "research_group": grp_ai,
                "title": "Türkçe Bilimsel Metinler İçin Alan Uyarlamalı Büyük Dil Modeli İnce Ayarı",
                "publication_type": Publication.PublicationType.ARTICLE,
                "authors": "U. Aktaş, D. Örnek",
                "venue": "Bilgisayar Bilimleri ve Mühendisliği Dergisi",
                "year": 2026,
                "volume_issue_pages": "Cilt 19, Sayı 1, s. 14-27",
                "doi": "10.54525/bbmd.2026.02",
                "index_type": "TR Dizin",
                "citation_count": 6,
                "abstract": "Akademik özet ve anahtar kelime çıkarımında Türkçe LLM adaptasyonunun başarıma etkisi değerlendirilmiştir.",
            },
            {
                "owner": users["baris.yildirim"],
                "research_group": grp_sec,
                "title": "Zero-Trust Verification Protocol for Federated Research Repositories",
                "publication_type": Publication.PublicationType.ARTICLE,
                "authors": "B. Yıldırım",
                "venue": "Computers & Security",
                "year": 2025,
                "volume_issue_pages": "Vol. 142, 103890",
                "doi": "10.1016/j.cose.2025.00004",
                "index_type": "SCI-E",
                "citation_count": 24,
                "abstract": "Kurumlar arası akademik veri paylaşımı için sıfır güven tabanlı kriptografik doğrulama protokolü sunulmuştur.",
            },
            {
                "owner": users["ece.karahan"],
                "research_group": grp_ai,
                "title": "Designing Accessible Researcher Portfolio Dashboards: A Human-Centered Study",
                "publication_type": Publication.PublicationType.CONFERENCE,
                "authors": "E. Karahan, U. Aktaş",
                "venue": "ACM CHI Extended Abstracts",
                "year": 2025,
                "volume_issue_pages": "pp. 1-8",
                "doi": "10.1145/chi.2025.00005",
                "index_type": "Scopus",
                "citation_count": 9,
                "abstract": "Akademisyenlerin yayın ve proje giriş süreçlerindeki bilişsel yükünü azaltan arayüz kalıpları değerlendirilmiştir.",
            },
        ]
        for pub in publications:
            Publication.objects.get_or_create(title=pub["title"], owner=pub["owner"], defaults=pub)

        # Projeler
        projects = [
            {
                "owner": users["deniz.ornek"],
                "research_group": grp_ai,
                "title": "Üniversiteler İçin Bütünleşik Akademik Veri ve Araştırma Grubu Yönetim Platformu",
                "project_code": "BAP-2025-YM-04",
                "funding_agency": "Üniversite BAP Koordinatörlüğü",
                "role": "Yürütücü",
                "start_date": date(2025, 3, 1),
                "end_date": date(2026, 12, 31),
                "status": Project.Status.ONGOING,
                "budget": "420.000 TL",
                "reference_url": "https://bap.akademik.example.edu.tr/proje/2025-ym-04",
                "verification_status": Project.VerificationStatus.VERIFIED,
                "summary": "Akademik faaliyetlerin tek merkezde toplanması ve bölüm araştırma gruplarının dışa açık vitrinlerle sergilenmesi amacıyla geliştirilen yazılım altyapısı.",
            },
            {
                "owner": users["umut.aktas"],
                "research_group": grp_ai,
                "title": "Akademik Yayınlardan Otomatik Araştırma Alanı ve İş Birliği Öneri Sistemi",
                "project_code": "ARDEB-1001-24E218",
                "funding_agency": "TÜBİTAK ARDEB 1001",
                "role": "Yürütücü",
                "start_date": date(2024, 9, 1),
                "end_date": date(2027, 9, 1),
                "status": Project.Status.ONGOING,
                "budget": "1.850.000 TL",
                "summary": "Bilimsel makale özetlerinden bilgi grafı çıkararak disiplinlerarası proje ortaklıklarını öneren yapay zeka platformu.",
            },
            {
                "owner": users["baris.yildirim"],
                "research_group": grp_sec,
                "title": "Dağıtık Akademik Kimlik ve Doğrulanabilir Başarım Sertifikası Altyapısı",
                "project_code": "TEYDEB-5230041",
                "funding_agency": "TÜBİTAK TEYDEB",
                "role": "Araştırmacı",
                "start_date": date(2023, 1, 15),
                "end_date": date(2025, 1, 15),
                "status": Project.Status.COMPLETED,
                "budget": "960.000 TL",
                "summary": "Akademik unvan, patent ve proje çıktılarının doğrulanabilir biçimde saklanmasını inceleyen araştırma projesi.",
            },
        ]
        for proj in projects:
            Project.objects.get_or_create(title=proj["title"], owner=proj["owner"], defaults=proj)

        # Tezler
        theses = [
            {
                "owner": users["deniz.ornek"],
                "title": "Kurumsal Akademik Bilgi Sistemleri İçin Ölçeklenebilir REST API ve Önbellekleme Mimarisi",
                "student_name": "Mert Kılıç",
                "level": Thesis.Level.MASTER,
                "institute": "Fen Bilimleri Enstitüsü - Yazılım Mühendisliği",
                "year": 2025,
                "status": Thesis.Status.COMPLETED,
                "summary": "Yüksek trafikli akademik dizinlerde yanıt süresini iyileştiren önbellekleme stratejileri geliştirilmiştir.",
            },
            {
                "owner": users["umut.aktas"],
                "title": "Çok Modlu Bilimsel Yayınlarda Otomatik Atıf Niyeti Sınıflandırması",
                "student_name": "Selin Aydın",
                "level": Thesis.Level.PHD,
                "institute": "Fen Bilimleri Enstitüsü - Bilgisayar Bilimleri",
                "year": 2026,
                "status": Thesis.Status.ONGOING,
                "summary": "Akademik metinlerdeki atıf cümlelerinin bağlamsal niyetini belirleyen derin öğrenme modelleri araştırılmaktadır.",
            },
        ]
        for th in theses:
            Thesis.objects.get_or_create(title=th["title"], owner=th["owner"], defaults=th)

        # Patentler
        Patent.objects.get_or_create(
            title="Akademik Yayın ve Proje Çıktılarından Otomatik Uzmanlık Profili Oluşturma Yöntemi",
            owner=users["deniz.ornek"],
            defaults={
                "application_number": "TR-2025/014829",
                "patent_type": Patent.PatentType.NATIONAL,
                "status": Patent.Status.EXAMINING,
                "application_date": date(2025, 6, 12),
                "summary": "Farklı akademik veri kaynaklarından toplanan kayıtları tekilleştirerek araştırmacı uzmanlık vektörü üreten yöntem.",
            },
        )
        Patent.objects.get_or_create(
            title="Blokzincir Tabanlı Dağıtık Bilimsel Hakemlik Doğrulama Mekanizması",
            owner=users["baris.yildirim"],
            defaults={
                "application_number": "EP-2024/098112",
                "patent_type": Patent.PatentType.INTERNATIONAL,
                "status": Patent.Status.GRANTED,
                "application_date": date(2023, 11, 4),
                "grant_date": date(2025, 4, 22),
                "reference_url": "https://register.epo.org/example/EP-2024",
                "verification_status": Patent.VerificationStatus.VERIFIED,
                "summary": "Hakem kimliğini gizli tutarken hakemlik katkısını doğrulanabilir kılan kriptografik protokol.",
            },
        )

        # Ödüller
        Award.objects.get_or_create(
            title="En İyi Bildiri Ödülü",
            owner=users["deniz.ornek"],
            defaults={
                "institution": "Ulusal Yazılım Mühendisliği Sempozyumu",
                "year": 2025,
                "category": "Konferans Ödülü",
                "description": "Akademik veri entegrasyonu ve araştırma grubu analitiği üzerine sunulan bildiriye verilmiştir.",
            },
        )
        Award.objects.get_or_create(
            title="Genç Bilim İnsanı Teşvik Ödülü",
            owner=users["umut.aktas"],
            defaults={
                "institution": "Ulusal Bilimler Akademisi",
                "year": 2024,
                "category": "Ulusal Bilim Ödülü",
                "description": "Doğal dil işleme alanındaki uluslararası yayınları ve proje liderliği nedeniyle takdim edilmiştir.",
            },
        )

        # Dersler
        courses = [
            {
                "owner": users["deniz.ornek"],
                "code": "YM-301",
                "title": "Yazılım Mimarisi ve Tasarımı",
                "level": Course.Level.UNDERGRADUATE,
                "semester": Course.Semester.FALL,
                "academic_year": 2026,
                "ects": 6,
                "syllabus_summary": "Katmanlı mimari, mikroservisler, tasarım örüntüleri, REST API tasarımı ve mimari karar kayıtları.",
            },
            {
                "owner": users["deniz.ornek"],
                "code": "YM-512",
                "title": "Dağıtık Sistemler ve Bulut Bilişim",
                "level": Course.Level.GRADUATE,
                "semester": Course.Semester.SPRING,
                "academic_year": 2026,
                "ects": 7,
                "syllabus_summary": "Konsensüs algoritmaları, konteyner orkestrasyonu, gözlemlenebilirlik ve ölçeklenebilir veri depoları.",
            },
            {
                "owner": users["umut.aktas"],
                "code": "YM-408",
                "title": "Doğal Dil İşleme Temelleri",
                "level": Course.Level.UNDERGRADUATE,
                "semester": Course.Semester.FALL,
                "academic_year": 2026,
                "ects": 5,
                "syllabus_summary": "Metin ön işleme, gömme vektörleri, Transformer mimarisi ve büyük dil modeli uygulamaları.",
            },
            {
                "owner": users["ece.karahan"],
                "code": "YM-204",
                "title": "İnsan-Bilgisayar Etkileşimi",
                "level": Course.Level.UNDERGRADUATE,
                "semester": Course.Semester.SPRING,
                "academic_year": 2026,
                "ects": 5,
                "syllabus_summary": "Kullanılabilirlik testleri, bilgi mimarisi, erişilebilirlik standartları ve etkileşimli prototipleme.",
            },
        ]
        for crs in courses:
            Course.objects.get_or_create(code=crs["code"], owner=crs["owner"], defaults=crs)

        # Etkinlikler
        ScientificEvent.objects.get_or_create(
            title="19. Ulusal Yazılım Mühendisliği Sempozyumu",
            owner=users["deniz.ornek"],
            defaults={
                "event_type": ScientificEvent.EventType.SYMPOSIUM,
                "role": "Oturum Başkanı & Konuşmacı",
                "location": "İstanbul, Türkiye",
                "event_date": date(2025, 10, 16),
                "description": "Yazılım mimarileri ve kurumsal bilgi sistemleri oturumunda bildiri sunumu ve oturum başkanlığı.",
            },
        )
        ScientificEvent.objects.get_or_create(
            title="Yapay Zeka ve Açık Bilim Çalıştayı",
            owner=users["umut.aktas"],
            defaults={
                "event_type": ScientificEvent.EventType.WORKSHOP,
                "role": "Davetli Konuşmacı",
                "location": "Ankara, Türkiye",
                "event_date": date(2026, 4, 8),
                "description": "Açık erişimli akademik veri setlerinde Türkçe büyük dil modellerinin kullanımı üzerine davetli konuşma.",
            },
        )

        # Üyelikler
        Membership.objects.get_or_create(
            organization="IEEE Computer Society",
            owner=users["deniz.ornek"],
            defaults={
                "role": "Senior Member",
                "start_year": 2020,
                "is_current": True,
                "description": "Yazılım mühendisliği teknik komitesi ve konferans hakem kurulu üyeliği.",
            },
        )
        Membership.objects.get_or_create(
            organization="Bilişim ve Erişilebilirlik Çalışma Grubu",
            owner=users["ece.karahan"],
            defaults={
                "role": "Bilim Kurulu Üyesi",
                "start_year": 2022,
                "is_current": True,
                "description": "Kullanıcı deneyimi ve dijital erişilebilirlik çalışma grubu üyesi.",
            },
        )

        self.stdout.write(self.style.SUCCESS("KVKK uyumlu kurgusal vitrin verileri başarıyla yüklendi!"))
