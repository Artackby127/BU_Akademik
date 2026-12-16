from django.contrib.auth import get_user_model
from django.core.management import call_command
from rest_framework import status
from rest_framework.test import APITestCase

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


class AcademicSystemAPITests(APITestCase):
    def setUp(self):
        self.admin_user = User.objects.create_user(
            username="yonetici",
            email="yonetici@example.edu.tr",
            password="TestPassword123!",
            first_name="Yönetici",
            last_name="Hesap",
            role=User.Role.ADMIN,
            is_staff=True,
        )
        self.admin_user.profile.title = "Prof. Dr."
        self.admin_user.profile.department = "Yazılım Mühendisliği"
        self.admin_user.profile.save()

        self.user1 = User.objects.create_user(
            username="ali.veli",
            email="ali.veli@example.edu.tr",
            password="TestPassword123!",
            first_name="Ali",
            last_name="Veli",
        )
        self.user1.profile.title = "Dr. Öğr. Üyesi"
        self.user1.profile.department = "Yazılım Mühendisliği"
        self.user1.profile.research_areas = "Yapay Zeka, Yazılım Mimarisi"
        self.user1.profile.save()

        self.user2 = User.objects.create_user(
            username="ayse.can",
            email="ayse.can@example.edu.tr",
            password="TestPassword123!",
            first_name="Ayşe",
            last_name="Can",
        )
        self.user2.profile.title = "Doç. Dr."
        self.user2.profile.department = "Bilgisayar Mühendisliği"
        self.user2.profile.save()

        self.group = ResearchGroup.objects.create(
            name="Yazılım Kalite Lab",
            short_code="YKL",
            department="Yazılım Mühendisliği",
            description="Test grubu",
            research_topics="Test, Otomasyon",
        )
        ResearchGroupMember.objects.create(
            group=self.group, researcher=self.user1, role=ResearchGroupMember.MemberRole.LEADER
        )

        self.pub1 = Publication.objects.create(
            owner=self.user1,
            research_group=self.group,
            title="Test Makale Başlığı",
            publication_type=Publication.PublicationType.ARTICLE,
            authors="A. Veli",
            venue="IEEE Software",
            year=2025,
            citation_count=12,
        )
        self.private_pub = Publication.objects.create(
            owner=self.user1,
            title="Taslak Gizli Makale",
            publication_type=Publication.PublicationType.PREPRINT,
            authors="A. Veli",
            venue="Taslak Dergi",
            year=2026,
            is_public=False,
        )

    def _auth_as(self, username, password="TestPassword123!"):
        login_res = self.client.post(
            "/api/auth/login/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['access']}")

    def test_health_and_dynamic_filters(self):
        health = self.client.get("/api/health/")
        self.assertEqual(health.status_code, status.HTTP_200_OK)
        self.assertEqual(health.data["status"], "ok")
        self.assertEqual(health.data["version"], "1.0.0")

        filters = self.client.get("/api/researchers/filters/")
        self.assertEqual(filters.status_code, status.HTTP_200_OK)
        self.assertIn("Yazılım Mühendisliği", filters.data["departments"])
        self.assertIn("Bilgisayar Mühendisliği", filters.data["departments"])
        self.assertIn("Dr. Öğr. Üyesi", filters.data["titles"])

    def test_public_researchers_and_privacy_isolation(self):
        res = self.client.get("/api/public/overview/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["counts"]["researchers"], 3)
        # Only public publication is counted
        self.assertEqual(res.data["counts"]["publications"], 1)

        dir_res = self.client.get("/api/researchers/?department=Bilgisayar")
        self.assertEqual(dir_res.status_code, status.HTTP_200_OK)
        self.assertEqual(dir_res.data["count"], 1)

        # Private publication is hidden from anonymous researcher profile
        detail = self.client.get(f"/api/researchers/{self.user1.id}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        self.assertEqual(len(detail.data["activities"]["publications"]), 1)

        # Hiding user2's profile removes them from public directory
        self.user2.profile.is_public = False
        self.user2.profile.save()
        dir_after = self.client.get("/api/researchers/?department=Bilgisayar")
        self.assertEqual(dir_after.data["count"], 0)

    def test_register_login_me_and_password_change(self):
        reg_res = self.client.post(
            "/api/auth/register/",
            {
                "username": "yeni.uye",
                "email": "yeni.uye@example.edu.tr",
                "first_name": "Yeni",
                "last_name": "Üye",
                "password": "StrongPassword99!",
                "title": "Arş. Gör.",
                "department": "Endüstri Mühendisliği",
            },
            format="json",
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(reg_res.data["pending_approval"])
        new_user_id = reg_res.data["id"]

        # Before admin approval, login is rejected with clear message
        pending_login = self.client.post(
            "/api/auth/login/",
            {"username": "yeni.uye", "password": "StrongPassword99!"},
            format="json",
        )
        self.assertEqual(pending_login.status_code, status.HTTP_400_BAD_REQUEST)

        # Admin approves newly registered academic
        self._auth_as("yonetici")
        approve_res = self.client.patch(
            f"/api/auth/admin/users/{new_user_id}/",
            {"is_active": True},
            format="json",
        )
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)
        self.assertTrue(approve_res.data["is_active"])

        self._auth_as("yeni.uye", "StrongPassword99!")
        me_res = self.client.get("/api/auth/me/")
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["profile"]["title"], "Arş. Gör.")

        patch_res = self.client.patch(
            "/api/auth/me/",
            {"profile": {"office_location": "B-401"}},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["profile"]["office_location"], "B-401")

        bad_pw = self.client.post(
            "/api/auth/change-password/",
            {"current_password": "WrongPassword!", "new_password": "NewPassword456!"},
            format="json",
        )
        self.assertEqual(bad_pw.status_code, status.HTTP_400_BAD_REQUEST)

        pw_res = self.client.post(
            "/api/auth/change-password/",
            {"current_password": "StrongPassword99!", "new_password": "NewPassword456!"},
            format="json",
        )
        self.assertEqual(pw_res.status_code, status.HTTP_200_OK)

    def test_all_eight_activity_categories_crud_and_ownership(self):
        self._auth_as("ali.veli")

        endpoints_payloads = [
            (
                "/api/activities/publications/",
                {
                    "title": "Yeni Yayın",
                    "publication_type": "Bildiri",
                    "authors": "A. Veli",
                    "venue": "Dergi",
                    "year": 2026,
                },
            ),
            ("/api/activities/projects/", {"title": "Yeni Proje", "funding_agency": "TÜBİTAK", "role": "Yürütücü"}),
            ("/api/activities/theses/", {"title": "Yeni Tez", "student_name": "Test Öğrenci", "year": 2025}),
            ("/api/activities/patents/", {"title": "Yeni Patent", "application_number": "TR-2026/01"}),
            ("/api/activities/awards/", {"title": "Yeni Ödül", "institution": "TÜBA", "year": 2025}),
            ("/api/activities/courses/", {"code": "YM-101", "title": "Programlama", "academic_year": 2026, "ects": 5}),
            ("/api/activities/events/", {"title": "Seminer", "role": "Konuşmacı"}),
            ("/api/activities/memberships/", {"organization": "ACM", "role": "Üye", "start_year": 2024}),
        ]

        created_pub_id = None
        for endpoint, payload in endpoints_payloads:
            res = self.client.post(endpoint, payload, format="json")
            self.assertEqual(res.status_code, status.HTTP_201_CREATED, msg=f"Failed on {endpoint}: {res.data}")
            if "publications" in endpoint:
                created_pub_id = res.data["id"]

        # Update own publication
        patch_pub = self.client.patch(
            f"/api/activities/publications/{created_pub_id}/",
            {"citation_count": 7},
            format="json",
        )
        self.assertEqual(patch_pub.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_pub.data["citation_count"], 7)

        # Dashboard summary checks all 8 categories
        dash_res = self.client.get("/api/dashboard/summary/")
        self.assertEqual(dash_res.status_code, status.HTTP_200_OK)
        self.assertEqual(dash_res.data["counts"]["publications"], 3)
        self.assertEqual(dash_res.data["counts"]["projects"], 1)
        self.assertEqual(dash_res.data["total_activities"], 10)

        # User2 cannot delete user1's publication
        self._auth_as("ayse.can")
        forbidden_res = self.client.delete(f"/api/activities/publications/{created_pub_id}/")
        self.assertEqual(forbidden_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_research_group_crud_and_member_management(self):
        # Non-leader user2 cannot add members
        self._auth_as("ayse.can")
        denied = self.client.post(
            f"/api/groups/{self.group.slug}/members/",
            {"researcher_id": self.user2.id, "role": "Araştırmacı"},
            format="json",
        )
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # Leader user1 can add & remove members and edit group
        self._auth_as("ali.veli")
        add_res = self.client.post(
            f"/api/groups/{self.group.slug}/members/",
            {"researcher_id": self.user2.id, "role": "Araştırmacı"},
            format="json",
        )
        self.assertEqual(add_res.status_code, status.HTTP_201_CREATED)

        grp_detail = self.client.get(f"/api/groups/{self.group.slug}/")
        self.assertEqual(len(grp_detail.data["members"]), 2)

        edit_grp = self.client.patch(
            f"/api/groups/{self.group.slug}/",
            {"short_code": "YKL-2"},
            format="json",
        )
        self.assertEqual(edit_grp.status_code, status.HTTP_200_OK)
        self.assertEqual(edit_grp.data["short_code"], "YKL-2")

        del_member = self.client.delete(
            f"/api/groups/{self.group.slug}/members/",
            {"researcher_id": self.user2.id},
            format="json",
        )
        self.assertEqual(del_member.status_code, status.HTTP_204_NO_CONTENT)

    def test_admin_user_management_permissions(self):
        # Regular academic cannot access admin users list
        self._auth_as("ali.veli")
        denied = self.client.get("/api/auth/admin/users/")
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # Department admin can list and update role / active status
        self._auth_as("yonetici")
        list_res = self.client.get("/api/auth/admin/users/")
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data["count"], 3)

        upd_res = self.client.patch(
            f"/api/auth/admin/users/{self.user2.id}/",
            {"role": "admin", "is_active": False},
            format="json",
        )
        self.assertEqual(upd_res.status_code, status.HTTP_200_OK)
        self.user2.refresh_from_db()
        self.assertEqual(self.user2.role, User.Role.ADMIN)
        self.assertFalse(self.user2.is_active)

    def test_unified_search_and_year_filter(self):
        search_res = self.client.get("/api/search/?q=Makale&year=2025")
        self.assertEqual(search_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(search_res.data["results"]["publications"]), 1)

        empty_year = self.client.get("/api/search/?q=Makale&year=2020&category=publications")
        self.assertEqual(empty_year.status_code, status.HTTP_200_OK)
        self.assertEqual(len(empty_year.data["results"]["publications"]), 0)

    def test_activity_verification_workflow(self):
        # Regular academic creates a project with reference_url, cannot self-verify
        self._auth_as("ali.veli")
        proj_res = self.client.post(
            "/api/activities/projects/",
            {
                "title": "Doğrulanacak Proje",
                "funding_agency": "TÜBİTAK",
                "role": "Yürütücü",
                "reference_url": "https://tubitak.gov.tr/example",
                "verification_status": "Doğrulandı",
            },
            format="json",
        )
        self.assertEqual(proj_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(proj_res.data["verification_status"], "Beyan Edildi")
        proj_id = proj_res.data["id"]

        # Non-admin cannot call verify endpoint
        denied_verify = self.client.post(
            f"/api/activities/projects/{proj_id}/verify/",
            {"verification_status": "Doğrulandı"},
            format="json",
        )
        self.assertEqual(denied_verify.status_code, status.HTTP_403_FORBIDDEN)

        # Department admin views queue and verifies the project
        self._auth_as("yonetici")
        queue_res = self.client.get("/api/admin/verifications/?category=projects")
        self.assertEqual(queue_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(queue_res.data["count"], 1)

        verify_res = self.client.post(
            f"/api/activities/projects/{proj_id}/verify/",
            {"verification_status": "Doğrulandı", "verification_note": "TÜBİTAK kodu doğrulandı."},
            format="json",
        )
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)
        self.assertEqual(verify_res.data["verification_status"], "Doğrulandı")
        self.assertEqual(verify_res.data["verification_note"], "TÜBİTAK kodu doğrulandı.")

    def test_create_admin_command_isolates_admin_from_public_directory(self):
        call_command(
            "create_admin",
            username="sistem.yonetici",
            email="sistem.yonetici@example.edu.tr",
            password="AdminStrongPassword99!",
        )
        admin_acc = User.objects.get(username="sistem.yonetici")
        self.assertTrue(admin_acc.is_staff)
        self.assertTrue(admin_acc.is_superuser)
        self.assertEqual(admin_acc.role, User.Role.ADMIN)
        self.assertFalse(admin_acc.profile.is_public)
