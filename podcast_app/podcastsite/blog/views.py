# blog/views.py
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from .models import BlogPost
from .serializers import BlogPostSerializer
from rest_framework.response import Response

# blog/views.py
from django.views.generic import ListView, CreateView, UpdateView, DeleteView, View
from django.contrib.auth.mixins import LoginRequiredMixin
from django.urls import reverse_lazy
from django.shortcuts import get_object_or_404, redirect
from django.db.models import Q
from .models import BlogPost
from .forms import BlogPostForm
from podcast.views import StandardResultsSetPagination

from datetime import timedelta
from django.utils import timezone


class BlogPostViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for Blog Posts.
    Read-only access.
    
    Features:
    - Pagination (20 items per page)
    - Search (title, content)
    - Ordering (by date)
    - Detail view via Slug
    - Custom action for recent posts
    """
    # Only select published posts, ordered by newest first
    queryset = BlogPost.objects.filter(is_published=True).select_related('author').order_by('-published_at', '-pk')
    serializer_class = BlogPostSerializer
    
    # 1. Set the custom pagination class
    pagination_class = StandardResultsSetPagination

    # 2. Use 'slug' for looking up individual posts (e.g., /api/blog/my-post-slug/)
    lookup_field = 'slug'

    # 3. Configure Filter Backends:
    # SearchFilter -> For text search (e.g., ?search=keyword)
    # OrderingFilter -> For sorting (e.g., ?ordering=published_at)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    
    # Define fields for searching
    search_fields = ['title', 'content']
    
    # Define fields allowed for ordering
    ordering_fields = ['published_at', 'title']

    # ----------------------------------------------------------------
    # Action: Get the LAST 2 posts (Recent)
    # Endpoint: /api/blog/recent/
    # ----------------------------------------------------------------
    
    def get_queryset(self):
        # کوئری‌ست پایه (فقط منتشر شده‌ها و مرتب‌سازی)
        queryset = BlogPost.objects.filter(is_published=True).select_related('author').order_by('-published_at', '-pk')

        # دریافت پارامتر فیلتر زمان از URL
        date_range = self.request.query_params.get('date_range')
        
        if date_range:
            now = timezone.now()
            
            if date_range == 'today':
                # پست‌های امروز
                queryset = queryset.filter(published_at__date=timezone.localdate(now))
            
            elif date_range == 'week':
                # پست‌های ۷ روز اخیر
                start_date = now - timedelta(days=7)
                queryset = queryset.filter(published_at__gte=start_date)
            
            elif date_range == '6months':
                # پست‌های ۶ ماه (تقریباً ۱۸۰ روز) اخیر
                start_date = now - timedelta(days=180)
                queryset = queryset.filter(published_at__gte=start_date)
            
            # حالت 'all' نیازی به فیلتر ندارد و همان کوئری‌ست اصلی برمی‌گردد

        return queryset
    
    @action(detail=False, methods=['get'])
    def recent(self, request):
        """
        Returns the last 2 published blog posts.
        Useful for homepage widgets or "Recent Posts" sections.
        """
        # Slice the queryset to get the first 2 items
        recent_posts = self.get_queryset()[:2]
        serializer = self.get_serializer(recent_posts, many=True)
        return Response(serializer.data)
    
# --- 1. List View ---
class BlogPostListView(LoginRequiredMixin, ListView):
    model = BlogPost
    template_name = 'custom_admin/blog/post_list.html'
    context_object_name = 'posts'
    paginate_by = 10

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Search Logic
        search_query = self.request.GET.get('q')
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) | 
                Q(content__icontains=search_query)
            )

        # Filter Logic (Published Status)
        status_filter = self.request.GET.get('status')
        if status_filter == 'published':
            queryset = queryset.filter(is_published=True)
        elif status_filter == 'draft':
            queryset = queryset.filter(is_published=False)
            
        # Default ordering
        return queryset.order_by('-published_at')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['current_search'] = self.request.GET.get('q', '')
        context['current_status'] = self.request.GET.get('status', 'all')
        return context

# --- 2. Create View ---
class BlogPostCreateView(LoginRequiredMixin, CreateView):
    model = BlogPost
    form_class = BlogPostForm
    template_name = 'custom_admin/blog/post_form.html'
    success_url = reverse_lazy('blog-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = "نوشتن مقاله جدید"
        return context

# --- 3. Update View ---
class BlogPostUpdateView(LoginRequiredMixin, UpdateView):
    model = BlogPost
    form_class = BlogPostForm
    template_name = 'custom_admin/blog/post_form.html'
    success_url = reverse_lazy('blog-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = f"ویرایش مقاله: {self.object.title}"
        return context

# --- 4. Delete View ---
class BlogPostDeleteView(LoginRequiredMixin, DeleteView):
    model = BlogPost
    template_name = 'custom_admin/blog/post_confirm_delete.html'
    success_url = reverse_lazy('blog-list')

# --- 5. Toggle Publish Status (Quick Action) ---
class TogglePublishStatusView(LoginRequiredMixin, View):
    def get(self, request, pk):
        post = get_object_or_404(BlogPost, pk=pk)
        post.is_published = not post.is_published
        post.save()
        return redirect('blog-list')