from django.contrib import admin
from django.utils.html import format_html
from .models import Feedback, CollaborationRequest, Guest

@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'email', 'short_message', 'created_at', 'is_read')
    list_filter = ('is_read', 'created_at')
    search_fields = ('full_name', 'email', 'message')
    readonly_fields = ('created_at',)
    
    # Allows toggling read status directly from the list view
    list_editable = ('is_read',)
    
    actions = ['mark_as_read', 'mark_as_unread']

    def short_message(self, obj):
        """Truncates the message for the list view to keep it clean."""
        return obj.message[:50] + '...' if len(obj.message) > 50 else obj.message
    short_message.short_description = "Message Preview"

    # --- Custom Actions ---
    @admin.action(description='Mark selected feedback as Read')
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)

    @admin.action(description='Mark selected feedback as Unread')
    def mark_as_unread(self, request, queryset):
        queryset.update(is_read=False)


@admin.register(CollaborationRequest)
class CollaborationRequestAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'skill_set', 'portfolio_link_clickable', 'created_at', 'is_reviewed')
    list_filter = ('is_reviewed', 'created_at')
    search_fields = ('full_name', 'email', 'skill_set', 'message')
    readonly_fields = ('created_at',)
    
    list_editable = ('is_reviewed',)
    
    actions = ['mark_as_reviewed']

    fieldsets = (
        ('Applicant Details', {
            'fields': ('full_name', 'email', 'phone_number', 'portfolio_link')
        }),
        ('Proposal', {
            'fields': ('skill_set', 'message')
        }),
        ('Status', {
            'fields': ('is_reviewed', 'created_at')
        }),
    )

    def portfolio_link_clickable(self, obj):
        """Makes the portfolio URL clickable in the admin list."""
        if obj.portfolio_link:
            return format_html('<a href="{}" target="_blank">View Portfolio</a>', obj.portfolio_link)
        return "-"
    portfolio_link_clickable.short_description = "Portfolio"

    # --- Custom Actions ---
    @admin.action(description='Mark selected requests as Reviewed')
    def mark_as_reviewed(self, request, queryset):
        updated_count = queryset.update(is_reviewed=True)
        self.message_user(request, f"{updated_count} requests marked as reviewed.")
        

@admin.register(Guest)
class GuestAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'created_at')
    search_fields = ('full_name', 'bio')
    filter_horizontal = ('episodes',)