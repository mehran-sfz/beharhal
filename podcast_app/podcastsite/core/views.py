# core/views.py
from rest_framework import viewsets, views
from rest_framework.response import Response
from .models import Person, DonationLink, PodcastInfo, SiteImages
from .serializers import PersonSerializer, DonationLinkSerializer, PodcastInfoSerializer, SiteImagesSerializer, PodcastSocialsSerializer
from django_filters.rest_framework import DjangoFilterBackend

from django.contrib.auth.views import LoginView
from django.urls import reverse_lazy
from django.views.generic import TemplateView, UpdateView, CreateView, DeleteView, ListView
from django.contrib.auth.mixins import LoginRequiredMixin
from podcast.models import Episode
from blog.models import BlogPost
from communication.models import Feedback, CollaborationRequest

from .forms import PodcastInfoForm, DonationLinkForm, PersonForm, SiteImagesForm


# ====================================================================
# --------------------------- API ViewSets ---------------------------
# ====================================================================

class PersonViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Person.objects.order_by('pk')
    serializer_class = PersonSerializer
    
    filter_backends = [DjangoFilterBackend]
    
    filterset_fields = ['role']

class DonationLinkViewSet(viewsets.ReadOnlyModelViewSet):
    # API endpoint for donation links.
    queryset = DonationLink.objects.filter(is_active=True)
    serializer_class = DonationLinkSerializer

class PodcastInfoView(views.APIView):
    # Custom view to return the single instance of PodcastInfo
    def get(self, request):
        info = PodcastInfo.objects.first()
        serializer = PodcastInfoSerializer(info, context={'request': request})
        return Response(serializer.data)

class SiteImagesAPIView(views.APIView):
    """
    API Endpoint to fetch site images.
    Supports selecting specific fields via '?fields=' query parameter.
    Example: /api/site-images/?fields=logo,favicon
    """
    
    def get(self, request):
        # Reading the public endpoint must not create data.
        instance = SiteImages.objects.filter(pk=1).first() or SiteImages(pk=1)
        
        # Get 'fields' from URL query params (e.g., ?fields=logo,main_background)
        fields_param = request.query_params.get('fields')
        target_fields = None
        
        if fields_param:
            # Split the string by comma to get a list
            target_fields = [field.strip() for field in fields_param.split(',') if field.strip()]
            
        # Initialize serializer with the dynamic fields
        serializer = SiteImagesSerializer(
            instance, 
            fields=target_fields, 
            context={'request': request} # Needed for absolute image URLs
        )
        
        return Response(serializer.data)
   
class PodcastSocialsView(views.APIView):
    # Custom view to return only social media links from PodcastInfo
    def get(self, request):
        info = PodcastInfo.objects.first()
        serializer = PodcastSocialsSerializer(info, context={'request': request})
        return Response(serializer.data)
    
# ====================================================================
# ----------------------- Custom Admin Views -------------------------
# ====================================================================

class AdminLoginView(LoginView):
    template_name = 'custom_admin/login.html'
    redirect_authenticated_user = True  # If user is already logged in, redirect them
    
    def get_success_url(self):
        # We will create this 'dashboard' URL later
        return reverse_lazy('dashboard') 
    
    def form_invalid(self, form):
        # Add a custom error class or logic if needed, 
        # but Django handles errors nicely by default.
        return super().form_invalid(form)
    
class DashboardView(LoginRequiredMixin, TemplateView):
    template_name = 'custom_admin/dashboard.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        
        # 1. Counts for Stat Cards
        context['total_episodes'] = Episode.objects.count()
        context['total_posts'] = BlogPost.objects.count()
        context['unread_feedback'] = Feedback.objects.filter(is_read=False).count()
        context['pending_collabs'] = CollaborationRequest.objects.filter(is_reviewed=False).count()
        
        # 2. Recent Data for Tables
        context['recent_episodes'] = Episode.objects.all().order_by('-published_date')[:5]
        context['recent_feedbacks'] = Feedback.objects.filter(is_read=False).order_by('-created_at')[:5]

        return context
    


# --- 1. Main Settings View (PodcastInfo + Donation List) ---
class SiteSettingsView(LoginRequiredMixin, UpdateView):
    """
    Handles PodcastInfo editing.
    Also sends 'donation_links' to the context for listing.
    Acts like a Singleton view (get_object creates instance if missing).
    """
    model = PodcastInfo
    form_class = PodcastInfoForm
    template_name = 'custom_admin/settings/settings_home.html'
    success_url = reverse_lazy('site-settings')

    def get_object(self, queryset=None):
        # Try to get the first object, if not exists, create one
        obj, created = PodcastInfo.objects.get_or_create(pk=1)
        return obj

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        # Add donation links to the same page
        context['donation_links'] = DonationLink.objects.all()
        return context


# --- 2. Donation Create View ---
class DonationCreateView(LoginRequiredMixin, CreateView):
    model = DonationLink
    form_class = DonationLinkForm
    template_name = 'custom_admin/settings/donation_form.html'
    success_url = reverse_lazy('site-settings')
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = "افزودن روش حمایت مالی"
        return context


# --- 3. Donation Update View ---
class DonationUpdateView(LoginRequiredMixin, UpdateView):
    model = DonationLink
    form_class = DonationLinkForm
    template_name = 'custom_admin/settings/donation_form.html'
    success_url = reverse_lazy('site-settings')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = f"ویرایش: {self.object.platform_name}"
        return context


# --- 4. Donation Delete View ---
class DonationDeleteView(LoginRequiredMixin, DeleteView):
    model = DonationLink
    template_name = 'custom_admin/settings/donation_confirm_delete.html'
    success_url = reverse_lazy('site-settings')
    

# --- 1. Person List View ---
class PersonListView(LoginRequiredMixin, ListView):
    model = Person
    template_name = 'custom_admin/people/person_list.html'
    context_object_name = 'people'
    paginate_by = 12 # Grid layout usually fits 3 or 4 per row

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Search by Name
        search_query = self.request.GET.get('q')
        if search_query:
            queryset = queryset.filter(full_name__icontains=search_query)

        # Filter by Role
        role_filter = self.request.GET.get('role')
        if role_filter:
            queryset = queryset.filter(role=role_filter)
            
        return queryset.order_by('full_name')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['current_search'] = self.request.GET.get('q', '')
        context['current_role'] = self.request.GET.get('role', '')
        return context

# --- 2. Person Create View ---
class PersonCreateView(LoginRequiredMixin, CreateView):
    model = Person
    form_class = PersonForm
    template_name = 'custom_admin/people/person_form.html'
    success_url = reverse_lazy('person-list')
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = "افزودن شخص جدید"
        return context

# --- 3. Person Update View ---
class PersonUpdateView(LoginRequiredMixin, UpdateView):
    model = Person
    form_class = PersonForm
    template_name = 'custom_admin/people/person_form.html'
    success_url = reverse_lazy('person-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = f"ویرایش: {self.object.full_name}"
        return context

# --- 4. Person Delete View ---
class PersonDeleteView(LoginRequiredMixin, DeleteView):
    model = Person
    template_name = 'custom_admin/people/person_confirm_delete.html'
    success_url = reverse_lazy('person-list')
    
class SiteImagesView(LoginRequiredMixin, UpdateView):
    model = SiteImages
    form_class = SiteImagesForm
    template_name = 'custom_admin/settings/site_images.html'
    success_url = reverse_lazy('site-images')

    def get_object(self, queryset=None):
        # الگوی Singleton: اگر وجود نداشت بساز، اگر بود همان را برگردان
        obj, created = SiteImages.objects.get_or_create(pk=1)
        return obj

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = "مدیریت تصاویر سایت"
        return context