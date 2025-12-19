import feedparser
from dateutil import parser as date_parser
from django.core.management.base import BaseCommand
from podcast.models import Episode
from podcastsite.settings import RSS_URL

class Command(BaseCommand):
    help = 'Syncs episodes from Anchor/Spotify RSS feed using update_or_create'

    def handle(self, *args, **options):
        # Your podcast RSS feed URL
        rss_url = RSS_URL
        
        if not rss_url:
            self.stderr.write("RSS_URL is not configured.")
            return
        
        self.stdout.write(f"Starting sync from {rss_url}...")
        
        # 1. Download and parse the RSS feed
        feed = feedparser.parse(rss_url)
        
        created_count = 0
        updated_count = 0
        
        for entry in feed.entries:
            # 2. Get GUID (Unique Identifier)
            # We use this to check if the episode exists
            guid = entry.id
            
            # 3. Extract basic information
            title = entry.title
            description = entry.summary  # or entry.description
            
            # Parse publication date to Python datetime object
            published_date = date_parser.parse(entry.published)
            
            # 4. Find audio file link (MP3)
            # Audio files are usually inside 'enclosures' tag in RSS
            audio_url = ""
            
            # Default values
            duration = "00:00"
            cover_image_url = ""
            
            # Loop through enclosures to find the audio file
            if hasattr(entry, 'enclosures'):
                for enclosure in entry.enclosures:
                    if enclosure.type == 'audio/mpeg' or enclosure.type == 'audio/x-m4a':
                        audio_url = enclosure.href
                        break
            
            # Extract duration (usually in itunes_duration)
            if 'itunes_duration' in entry:
                duration = entry.itunes_duration

            # 5. Find episode cover image
            if 'image' in entry:
                cover_image_url = entry.image.href
            elif 'itunes_image' in entry:
                cover_image_url = entry.itunes_image.href
            
            # 6. Extract Season and Episode Numbers
            season_number = 1
            episode_number = 1

            if 'itunes_season' in entry and entry.itunes_season:
                try:
                    season_number = int(entry.itunes_season)
                except ValueError:
                    pass 

            if 'itunes_episode' in entry and entry.itunes_episode:
                try:
                    episode_number = int(entry.itunes_episode)
                except ValueError:
                    pass 

            # 7. Update or Create Logic
            # It looks up the object by 'guid'. 
            # If found, it updates the fields in 'defaults'.
            # If not found, it creates a new one.
            episode, created = Episode.objects.update_or_create(
                guid=guid,
                defaults={
                    'title': title,
                    'description': description,
                    'audio_url': audio_url,
                    'cover_image_url': cover_image_url,
                    'published_date': published_date,
                    'duration': duration,
                    'season_number': season_number,
                    'episode_number': episode_number,
                }
            )
            
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f"Created: {title}"))
            else:
                updated_count += 1
                self.stdout.write(f"Updated: {title}")

        self.stdout.write(self.style.SUCCESS(f"\nSync Complete! Created: {created_count}, Updated: {updated_count}"))