# communication/urls.py
from django.urls import path
from .views import (
    FeedbackListView, FeedbackDetailView, 
    FeedbackDeleteView, ToggleReadStatusView,
    CollaborationListView, CollaborationDetailView, 
    CollaborationDeleteView, ToggleCollabStatusView,
    GuestListView, GuestCreateView, GuestUpdateView, GuestDeleteView,
)

urlpatterns = [
    path('feedback/', FeedbackListView.as_view(), name='feedback-list'),
    path('feedback/<int:pk>/', FeedbackDetailView.as_view(), name='feedback-detail'),
    path('feedback/delete/<int:pk>/', FeedbackDeleteView.as_view(), name='feedback-delete'),
    path('feedback/toggle/<int:pk>/', ToggleReadStatusView.as_view(), name='feedback-toggle'),
    
    path('collab/', CollaborationListView.as_view(), name='collab-list'),
    path('collab/<int:pk>/', CollaborationDetailView.as_view(), name='collab-detail'),
    path('collab/delete/<int:pk>/', CollaborationDeleteView.as_view(), name='collab-delete'),
    path('collab/toggle/<int:pk>/', ToggleCollabStatusView.as_view(), name='collab-toggle'),
    
    path('guests/', GuestListView.as_view(), name='guest-list'),
    path('guests/add/', GuestCreateView.as_view(), name='guest-add'),
    path('guests/edit/<int:pk>/', GuestUpdateView.as_view(), name='guest-edit'),
    path('guests/delete/<int:pk>/', GuestDeleteView.as_view(), name='guest-delete'),
]