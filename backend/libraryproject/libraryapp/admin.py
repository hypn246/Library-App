from django.contrib import admin

from libraryapp.models import Major, User, Tag, LearningMaterial, File, Rating, Receipt

admin.site.register(User)
admin.site.register(Tag)
admin.site.register(LearningMaterial)
admin.site.register(File)
admin.site.register(Rating)
admin.site.register(Receipt)
admin.site.register(Major)