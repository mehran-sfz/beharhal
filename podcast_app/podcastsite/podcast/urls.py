# podcast/urls.py
from django.urls import path
from .views import (
    EpisodeListView, 
    EpisodeCreateView, 
    EpisodeUpdateView, 
    EpisodeDeleteView
)

urlpatterns = [
    path('list/', EpisodeListView.as_view(), name='episode-list'),
    path('add/', EpisodeCreateView.as_view(), name='episode-add'),
    path('edit/<int:pk>/', EpisodeUpdateView.as_view(), name='episode-edit'),
    path('delete/<int:pk>/', EpisodeDeleteView.as_view(), name='episode-delete'),
]