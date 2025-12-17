# core/middleware.py
from django.shortcuts import redirect
from django.conf import settings
from django.urls import reverse
from django.core.exceptions import PermissionDenied

class PanelSecurityMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith('/panel/'):
            
            if not request.user.is_authenticated:
                login_url = settings.LOGIN_URL
                return redirect(f"{login_url}?next={request.path}")

            if not request.user.is_superuser:
                raise PermissionDenied("شما اجازه دسترسی به پنل مدیریت را ندارید.")

        response = self.get_response(request)
        return response