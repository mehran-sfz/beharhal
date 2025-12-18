# my_project/urls.py (Main URL configuration)
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter

# Import views from apps
from core.views import PersonViewSet, DonationLinkViewSet, PodcastInfoView, SiteImagesAPIView, PodcastSocialsView
from podcast.views import EpisodeViewSet
from blog.views import BlogPostViewSet
from communication.views import FeedbackCreateView, CollaborationCreateView, GuestViewSet
from django.views.generic import RedirectView
from django.contrib.auth.views import LogoutView
from core.views import AdminLoginView

from django.conf import settings
from django.conf.urls.static import static

# Create a router and register our viewsets with it.
router = DefaultRouter()
router.register(r'people', PersonViewSet)
router.register(r'donations', DonationLinkViewSet)
router.register(r'episodes', EpisodeViewSet)
router.register(r'blog', BlogPostViewSet, basename='blog')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', RedirectView.as_view(url='/panel/dashboard/', permanent=False), name='home'),
    
    path('login/', AdminLoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    
    # API Router URLs
    path('api/', include(router.urls)),
    path('api/episodes/latest/', EpisodeViewSet.as_view({'get': 'latest'}), name='latest-episode'),
    path('api/episodes/featured/', EpisodeViewSet.as_view({'get': 'featured'}), name='featured-episodes'),
    
    path('api/guests/', GuestViewSet.as_view({'get': 'list'}), name='guest-list'),
    
    
    # Custom API endpoints (not using ViewSets)
    path('api/info/', PodcastInfoView.as_view(), name='podcast-info'),
    path('api/socials/', PodcastSocialsView.as_view(), name='podcast-socials'),
    path('api/contact/feedback/', FeedbackCreateView.as_view(), name='submit-feedback'),
    path('api/contact/collaborate/', CollaborationCreateView.as_view(), name='submit-collab'),
    path('api/site-images/', SiteImagesAPIView.as_view(), name='api-site-images'),
    
    
    # Core app URLs
    path('panel/', include('core.urls')),
    path('panel/podcast/', include('podcast.urls')),
    path('panel/blog/', include('blog.urls')),
    path('panel/communication/', include('communication.urls')),
    
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)