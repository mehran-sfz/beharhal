import json
from io import StringIO

# podcast/views.py
from rest_framework import viewsets, filters, pagination
from rest_framework.decorators import action
from .serializers import EpisodeSerializer
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.response import Response

from django.views.generic import ListView, CreateView, UpdateView, DeleteView
from django.contrib.auth.mixins import LoginRequiredMixin
from django.urls import reverse_lazy
from django.db.models import Q
from django.contrib import messages
from django.core.exceptions import PermissionDenied
from django.core.management import call_command
from django.core.management.base import CommandError
from django.shortcuts import render, redirect
from django.views.decorators.http import require_http_methods
from .models import Episode, RSSFeedSettings
from .forms import EpisodeForm, RSSSettingsForm


# ====================================================================
# --------------------------- API ViewSets ---------------------------
# ====================================================================

# --- 1. Custom Pagination Class ---
class StandardResultsSetPagination(pagination.PageNumberPagination):
    """
    Configures pagination to return 20 items per page.
    """
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100

# --- 2. Episode ViewSet ---
class EpisodeViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for Episodes. Read-only access.
    Supports filtering, searching, and custom actions (latest, summary).
    """
    queryset = Episode.objects.prefetch_related('people').order_by('-published_date', '-pk')
    serializer_class = EpisodeSerializer
    
    # Set the custom pagination class defined above
    pagination_class = StandardResultsSetPagination

    # Configure Backends:
    # DjangoFilterBackend -> For exact field filtering (e.g., ?season_number=1)
    # SearchFilter -> For text search (e.g., ?search=keyword)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    
    # Define fields for filtering
    filterset_fields = ['season_number', 'episode_number'] 
    
    # Define fields for searching
    search_fields = ['title', 'description']

    # ----------------------------------------------------------------
    # Action: Get the SINGLE latest episode
    # Endpoint: /api/episodes/latest/
    # ----------------------------------------------------------------
    @action(detail=False, methods=['get'])
    def latest(self, request):
        """
        Returns only the most recent episode.
        """
        latest_episode = self.get_queryset().first()
        if latest_episode:
            serializer = self.get_serializer(latest_episode)
            return Response(serializer.data)
        return Response({"detail": "No episodes found."}, status=404)

    # ----------------------------------------------------------------
    # Action: Get a SUMMARY list (Last 6 episodes)
    # Endpoint: /api/episodes/summary/
    # ----------------------------------------------------------------
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """
        Returns the last 6 episodes.
        Useful for homepage widgets or summary sections.
        """
        # Slice the queryset to get the first 6 items
        summary_episodes = self.get_queryset()[:6]
        serializer = self.get_serializer(summary_episodes, many=True)
        return Response(serializer.data)
    
    
    @action(detail=False, methods=['get'])
    def seasons(self, request):
        seasons = Episode.objects.values_list('season_number', flat=True).distinct().order_by('season_number')
        return Response(list(seasons))
    
    
# ====================================================================
# ----------------------- Custom Admin Views -------------------------
# ====================================================================

# --- 1. List View with Search & Filter ---
class EpisodeListView(LoginRequiredMixin, ListView):
    model = Episode
    template_name = 'custom_admin/episode_list.html'
    context_object_name = 'episodes'
    paginate_by = 10  # Show 10 items per page

    def get_queryset(self):
        """
        Override default queryset to add Search and Filtering logic.
        """
        queryset = super().get_queryset()
        
        # Get query params from URL
        search_query = self.request.GET.get('q')
        sort_filter = self.request.GET.get('sort')

        # 1. Search Logic (Search by Title or Description)
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) | 
                Q(description__icontains=search_query)
            )

        # 2. Filter/Sorting Logic
        if sort_filter == 'oldest':
            queryset = queryset.order_by('published_date')
        else:
            # Default: Newest first
            queryset = queryset.order_by('-published_date')

        return queryset

    def get_context_data(self, **kwargs):
        # Pass current search/filter params back to template to keep state
        context = super().get_context_data(**kwargs)
        context['current_search'] = self.request.GET.get('q', '')
        context['current_sort'] = self.request.GET.get('sort', 'newest')
        return context


# --- 2. Create View (Add New) ---
class EpisodeCreateView(LoginRequiredMixin, CreateView):
    model = Episode
    form_class = EpisodeForm
    template_name = 'custom_admin/episode_form.html'
    success_url = reverse_lazy('episode-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = "افزودن اپیزود جدید"
        return context


# --- 3. Update View (Edit/Detail) ---
class EpisodeUpdateView(LoginRequiredMixin, UpdateView):
    model = Episode
    form_class = EpisodeForm
    template_name = 'custom_admin/episode_form.html'
    success_url = reverse_lazy('episode-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = f"ویرایش: {self.object.title}"
        return context


# --- 4. Delete View ---
class EpisodeDeleteView(LoginRequiredMixin, DeleteView):
    model = Episode
    template_name = 'custom_admin/episode_confirm_delete.html'
    success_url = reverse_lazy('episode-list')

@require_http_methods(['GET', 'POST'])
def rss_settings(request):
    if not (request.user.is_active and request.user.is_staff and request.user.is_superuser):
        raise PermissionDenied
    saved = RSSFeedSettings.objects.filter(pk=1).first()
    if request.method == 'POST' and request.POST.get('action') == 'import':
        if saved:
            try:
                counts = json.loads(call_command('sync_rss', stdout=StringIO(), as_json=True))
            except CommandError as exc:
                messages.error(request, str(exc))
            else:
                created, updated, skipped = counts
                messages.success(request, f'ورود اپیزودها تمام شد: {created} جدید، {updated} به‌روز شد، {skipped} رد شد.')
        return redirect('rss-settings')
    form = RSSSettingsForm(request.POST if request.method == 'POST' else None,
                           initial={'url': saved.url} if saved else None)
    if request.method == 'POST' and form.is_valid():
        RSSFeedSettings.objects.update_or_create(pk=1, defaults={'url': form.cleaned_data['url']})
        messages.success(request, 'لینک RSS ذخیره شد.')
        return redirect('rss-settings')
    return render(request, 'custom_admin/rss_settings.html', {'form': form, 'saved': bool(saved)})
