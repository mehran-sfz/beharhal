import feedparser
import requests
from dateutil import parser as date_parser
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone
from podcast.models import Episode


def positive_number(value):
    try:
        number = int(value)
        return number if 0 < number <= 2147483647 else 1
    except (TypeError, ValueError):
        return 1


class Command(BaseCommand):
    help = "Sync episodes from the configured podcast RSS feed."

    def handle(self, *args, **options):
        if not settings.RSS_URL:
            raise CommandError("RSS_URL is not configured.")

        try:
            response = requests.get(settings.RSS_URL, timeout=(5, 20))
            response.raise_for_status()
        except requests.RequestException as exc:
            raise CommandError("Failed to download the podcast feed.") from exc

        feed = feedparser.parse(response.content)
        if not feed.entries and feed.bozo:
            raise CommandError("The response did not contain a readable RSS feed.")

        created_count = updated_count = skipped_count = 0
        for entry in feed.entries:
            guid = str(entry.get("id") or entry.get("link") or "").strip()
            title = str(entry.get("title") or "").strip()
            raw_date = entry.get("published") or entry.get("updated")
            audio_url = next((
                item["href"] for item in entry.get("enclosures", [])
                if item.get("href") and str(item.get("type", "")).lower().startswith("audio/")
            ), "")
            if not guid or len(guid) > 255 or not title or not raw_date or not audio_url or len(audio_url) > 500:
                skipped_count += 1
                continue
            try:
                published = date_parser.parse(raw_date)
                if timezone.is_naive(published):
                    published = timezone.make_aware(published)
            except (TypeError, ValueError, OverflowError):
                skipped_count += 1
                continue

            image = entry.get("image") or entry.get("itunes_image") or {}
            cover = (image.get("href", "") if isinstance(image, dict) else str(image)) or ""
            _, created = Episode.objects.update_or_create(
                guid=guid,
                defaults={
                    "title": title[:255],
                    "description": entry.get("summary") or entry.get("description") or "",
                    "audio_url": audio_url,
                    "published_date": published,
                    "cover_image_url": cover if len(cover) <= 500 else "",
                    "duration": str(entry.get("itunes_duration") or "00:00")[:20],
                    "season_number": positive_number(entry.get("itunes_season")),
                    "episode_number": positive_number(entry.get("itunes_episode")),
                },
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(self.style.SUCCESS(
            f"RSS sync: {created_count} created, {updated_count} updated, {skipped_count} skipped."
        ))
