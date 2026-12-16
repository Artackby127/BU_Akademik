from django.contrib import admin

from .models import (
    Award,
    Course,
    Membership,
    Patent,
    Project,
    Publication,
    ScientificEvent,
    Thesis,
)

for model in [Publication, Project, Thesis, Patent, Award, Course, ScientificEvent, Membership]:
    admin.site.register(model)
