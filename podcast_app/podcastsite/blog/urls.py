# blog/urls.py
from django.urls import path
from .views import (
    BlogPostListView, BlogPostCreateView, 
    BlogPostUpdateView, BlogPostDeleteView,
    TogglePublishStatusView
)

urlpatterns = [
    path('list/', BlogPostListView.as_view(), name='blog-list'),
    path('add/', BlogPostCreateView.as_view(), name='blog-add'),
    path('edit/<int:pk>/', BlogPostUpdateView.as_view(), name='blog-edit'),
    path('delete/<int:pk>/', BlogPostDeleteView.as_view(), name='blog-delete'),
    path('toggle-status/<int:pk>/', TogglePublishStatusView.as_view(), name='blog-toggle-status'),
]