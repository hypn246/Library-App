from rest_framework.routers import DefaultRouter
from libraryapp import views
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

r = DefaultRouter()
r.register('users', views.UserView, basename='user')
r.register('learning-materials', views.LearningMaterialViewSet, basename='learning-material')
r.register('reciept', views.RecieptView, basename='reciept')
r.register('major', views.MajorViewSet, basename='major')
r.register('tags', views.TagViewSet, basename='tag')
r.register('borrows', views.BorrowViewSet, basename='borrow')

urlpatterns = [
    path('', include(r.urls)),
]
urlpatterns+= static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)