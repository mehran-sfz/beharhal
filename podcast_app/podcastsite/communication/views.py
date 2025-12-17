# communication/views.py
from rest_framework import generics, viewsets
from .models import Feedback, CollaborationRequest
from .serializers import FeedbackSerializer, CollaborationRequestSerializer, GuestSerializer
from rest_framework.permissions import AllowAny

from django.views.generic import ListView, DetailView, DeleteView, View, CreateView, UpdateView
from django.contrib.auth.mixins import LoginRequiredMixin
from django.urls import reverse_lazy
from django.shortcuts import get_object_or_404, redirect
from django.db.models import Q
from .models import Feedback, CollaborationRequest, Guest
from .forms import GuestForm


# ================================================================
# ----------------------- API Views ------------------------------
# ================================================================

class FeedbackCreateView(generics.CreateAPIView):
    # Endpoint to submit feedback. POST only.
    queryset = Feedback.objects.all()
    serializer_class = FeedbackSerializer
    permission_classes = [AllowAny] # Allow anyone to submit

class CollaborationCreateView(generics.CreateAPIView):
    # Endpoint to submit collaboration requests. POST only.
    queryset = CollaborationRequest.objects.all()
    serializer_class = CollaborationRequestSerializer
    permission_classes = [AllowAny]
    
class GuestViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint for viewing guest list.
    """
    queryset = Guest.objects.all().order_by('-created_at')
    serializer_class = GuestSerializer
    

# ================================================================
# ----------------------- Admin Panel Views ----------------------
# ================================================================

# --- 1. Feedback List View ---
class FeedbackListView(LoginRequiredMixin, ListView):
    model = Feedback
    template_name = 'custom_admin/feedback/feedback_list.html'
    context_object_name = 'feedbacks'
    paginate_by = 15

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Search Logic (Name or Email)
        search_query = self.request.GET.get('q')
        if search_query:
            queryset = queryset.filter(
                Q(full_name__icontains=search_query) | 
                Q(email__icontains=search_query)
            )

        # Filter Logic (Read/Unread)
        status_filter = self.request.GET.get('status')
        if status_filter == 'unread':
            queryset = queryset.filter(is_read=False)
        elif status_filter == 'read':
            queryset = queryset.filter(is_read=True)
            
        # Default ordering: Newest first
        return queryset.order_by('-created_at')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['current_search'] = self.request.GET.get('q', '')
        context['current_status'] = self.request.GET.get('status', 'all')
        # Count unread messages for badges
        context['unread_count'] = Feedback.objects.filter(is_read=False).count()
        return context


# --- 2. Feedback Detail View ---
class FeedbackDetailView(LoginRequiredMixin, DetailView):
    model = Feedback
    template_name = 'custom_admin/feedback/feedback_detail.html'
    context_object_name = 'feedback'

    def get_object(self):
        # Automatically mark as read when opened
        obj = super().get_object()
        if not obj.is_read:
            obj.is_read = True
            obj.save()
        return obj


# --- 3. Feedback Delete View ---
class FeedbackDeleteView(LoginRequiredMixin, DeleteView):
    model = Feedback
    template_name = 'custom_admin/feedback/feedback_confirm_delete.html'
    success_url = reverse_lazy('feedback-list')


# --- 4. Toggle Read Status (Quick Action from List) ---
class ToggleReadStatusView(LoginRequiredMixin, View):
    def get(self, request, pk):
        feedback = get_object_or_404(Feedback, pk=pk)
        feedback.is_read = not feedback.is_read
        feedback.save()
        return redirect('feedback-list')
    
    
# --- 5. Collaboration List View ---
class CollaborationListView(LoginRequiredMixin, ListView):
    model = CollaborationRequest
    template_name = 'custom_admin/collab/collab_list.html'
    context_object_name = 'requests'
    paginate_by = 10

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Search by Name, Email, or Skill
        search_query = self.request.GET.get('q')
        if search_query:
            queryset = queryset.filter(
                Q(full_name__icontains=search_query) | 
                Q(email__icontains=search_query) |
                Q(skill_set__icontains=search_query)
            )

        # Filter by Status
        status_filter = self.request.GET.get('status')
        if status_filter == 'pending':
            queryset = queryset.filter(is_reviewed=False)
        elif status_filter == 'reviewed':
            queryset = queryset.filter(is_reviewed=True)
            
        return queryset.order_by('-created_at')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['current_search'] = self.request.GET.get('q', '')
        context['current_status'] = self.request.GET.get('status', 'all')
        context['pending_count'] = CollaborationRequest.objects.filter(is_reviewed=False).count()
        return context

# --- 6. Collaboration Detail View ---
class CollaborationDetailView(LoginRequiredMixin, DetailView):
    model = CollaborationRequest
    template_name = 'custom_admin/collab/collab_detail.html'
    context_object_name = 'req' # 'request' is reserved in Django templates

# --- 7. Collaboration Delete View ---
class CollaborationDeleteView(LoginRequiredMixin, DeleteView):
    model = CollaborationRequest
    template_name = 'custom_admin/collab/collab_confirm_delete.html'
    success_url = reverse_lazy('collab-list')

# --- 8. Toggle Reviewed Status ---
class ToggleCollabStatusView(LoginRequiredMixin, View):
    def get(self, request, pk):
        collab = get_object_or_404(CollaborationRequest, pk=pk)
        collab.is_reviewed = not collab.is_reviewed
        collab.save()
        return redirect('collab-list')
    
    

class GuestListView(LoginRequiredMixin, ListView):
    model = Guest
    template_name = 'custom_admin/guests/guest_list.html'
    context_object_name = 'guests'
    paginate_by = 12

    def get_queryset(self):
        queryset = super().get_queryset()
        search_query = self.request.GET.get('q')
        if search_query:
            queryset = queryset.filter(full_name__icontains=search_query)
        return queryset.order_by('-created_at')

class GuestCreateView(LoginRequiredMixin, CreateView):
    model = Guest
    form_class = GuestForm
    template_name = 'custom_admin/guests/guest_form.html'
    success_url = reverse_lazy('guest-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = "افزودن مهمان جدید"
        return context

class GuestUpdateView(LoginRequiredMixin, UpdateView):
    model = Guest
    form_class = GuestForm
    template_name = 'custom_admin/guests/guest_form.html'
    success_url = reverse_lazy('guest-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['page_title'] = f"ویرایش مهمان: {self.object.full_name}"
        return context

class GuestDeleteView(LoginRequiredMixin, DeleteView):
    model = Guest
    template_name = 'custom_admin/guests/guest_confirm_delete.html'
    success_url = reverse_lazy('guest-list')
    
    
    
    
    