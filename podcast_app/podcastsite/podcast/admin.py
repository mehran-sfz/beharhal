from django import forms
from django.contrib import admin
from django.utils.html import format_html
from .models import Episode, RSSFeedSettings
from .rss_fetch import FeedFetchError, parse_public_https_url

@admin.register(Episode)
class EpisodeAdmin(admin.ModelAdmin):
    list_display = ('title', 'published_date', 'duration', 'cover_preview', 'has_audio')
    search_fields = ('title', 'description', 'guid')
    list_filter = ('published_date',)
    
    # Makes the ManyToMany selection interface much more user-friendly
    filter_horizontal = ('people',)
    
    readonly_fields = ('cover_preview', 'audio_player', 'created_at', 'updated_at')

    fieldsets = (
        ('Episode Details', {
            'fields': ('title', 'description', 'guid', 'published_date', 'duration', 'season_number', 'episode_number')
        }),
        ('Media Assets', {
            'fields': (
                ('audio_url', 'audio_player'), # Display side-by-side
                ('cover_image_url', 'cover_preview'),
            )
        }),
        ('Credits', {
            'fields': ('people',),
            'description': 'Select hosts, guests, and team members involved in this episode.'
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )

    def cover_preview(self, obj):
        if obj.cover_image_url:
            return format_html('<img src="{}" style="height: 50px; border-radius: 5px;" />', obj.cover_image_url)
        return "-"
    cover_preview.short_description = "Cover"

    def audio_player(self, obj):
        if obj.audio_url:
            return format_html(
                '<audio controls style="width: 250px;">'
                '<source src="{}" type="audio/mpeg">'
                'Your browser does not support the audio element.'
                '</audio>',
                obj.audio_url
            )
        return "No Audio Link"
    audio_player.short_description = "Audio Preview"

    def has_audio(self, obj):
        return bool(obj.audio_url)
    has_audio.boolean = True
    has_audio.short_description = "Audio?"


class RSSFeedAdminForm(forms.ModelForm):
    class Meta:
        model = RSSFeedSettings
        fields = ('url',)

    def clean_url(self):
        url = self.cleaned_data['url']
        try:
            parse_public_https_url(url)
        except FeedFetchError as exc:
            raise forms.ValidationError(str(exc)) from exc
        return url


@admin.register(RSSFeedSettings)
class RSSFeedSettingsAdmin(admin.ModelAdmin):
    form = RSSFeedAdminForm
    fields = ('url',)

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not RSSFeedSettings.objects.exists()
