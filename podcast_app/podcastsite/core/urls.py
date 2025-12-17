# core/urls.py
from django.urls import path
from .views import (
    DashboardView,
    SiteSettingsView, DonationCreateView,
    DonationUpdateView, DonationDeleteView,
    PersonListView, PersonCreateView,
    PersonUpdateView, PersonDeleteView,
    SiteImagesView,
)

urlpatterns = [
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    
    # Settings
    path('settings/', SiteSettingsView.as_view(), name='site-settings'),
    
    # Donation CRUD
    path('settings/donation/add/', DonationCreateView.as_view(), name='donation-add'),
    path('settings/donation/edit/<int:pk>/', DonationUpdateView.as_view(), name='donation-edit'),
    path('settings/donation/delete/<int:pk>/', DonationDeleteView.as_view(), name='donation-delete'),
    path('settings/images/', SiteImagesView.as_view(), name='site-images'),
    
    # Person CRUD
    path('people/', PersonListView.as_view(), name='person-list'),
    path('people/add/', PersonCreateView.as_view(), name='person-add'),
    path('people/edit/<int:pk>/', PersonUpdateView.as_view(), name='person-edit'),
    path('people/delete/<int:pk>/', PersonDeleteView.as_view(), name='person-delete'),
    
]