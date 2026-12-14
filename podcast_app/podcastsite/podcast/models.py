# podcast/models.py
from django.db import models

class Episode(models.Model):
    title = models.CharField(max_length=255)
    guid = models.CharField(max_length=255, unique=True, blank=True, null=True)
    description = models.TextField()
    audio_url = models.URLField(max_length=500)
    cover_image_url = models.URLField(max_length=500, blank=True, null=True)
    published_date = models.DateTimeField()
    duration = models.CharField(max_length=20, help_text="Format: MM:SS")
    people = models.ManyToManyField('core.Person', related_name='episodes', blank=True)
    
    # --- New Fields ---
    season_number = models.PositiveIntegerField(default=1, verbose_name="season number")
    episode_number = models.PositiveIntegerField(default=1, verbose_name="episode number")
    # ------------------

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_date']

    def __str__(self):
        return f"S{self.season_number}E{self.episode_number} - {self.title}"

class RSSFeedSettings(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    url = models.URLField('Podcast RSS URL', max_length=1000)

    class Meta:
        constraints = [models.CheckConstraint(condition=models.Q(id=1), name='podcast_single_rss_settings')]

    def __str__(self):
        return 'Podcast RSS feed'
