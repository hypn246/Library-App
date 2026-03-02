from rest_framework.permissions import IsAuthenticated

from libraryapp.models import USER_ROLE


class IsAdminUser(IsAuthenticated):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == USER_ROLE.Admin.value


class IsLibrarianUser(IsAuthenticated):
    def has_permission(self, request, view):
        return request.user and request.user.is_active == True and request.user.is_authenticated and request.user.role == USER_ROLE.Librarian.value

class IsStudentUser(IsAuthenticated):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role in [USER_ROLE.Librarian.value, USER_ROLE.Admin.value]