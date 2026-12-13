from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings
from django.utils import timezone

from .models import Episode


@override_settings(RSS_URL="https://example.test/podcast.xml")
class PodcastTests(TestCase):
    @patch("podcast.management.commands.sync_rss.requests.get")
    def test_rss_skips_invalid_entry_and_updates_by_guid(self, get):
        get.return_value.content = b"""
        <rss version="2.0"><channel><title>Podcast</title>
          <item><title>Missing media</title><guid>ignored</guid></item>
          <item><title>Episode 1</title><guid isPermaLink="false">keep</guid>
            <pubDate>Fri, 04 Dec 2026 10:00:00 GMT</pubDate>
            <enclosure url="https://example.test/episode.m4a" type="audio/mp4" length="20" />
          </item>
        </channel></rss>
        """
        for _ in range(2):
            call_command("sync_rss", stdout=StringIO())
        self.assertEqual(Episode.objects.count(), 1)
        episode = Episode.objects.get(guid="keep")
        self.assertEqual(episode.title, "Episode 1")
        self.assertEqual(episode.description, "")
        get.assert_called_with("https://example.test/podcast.xml", timeout=(5, 20))

    @override_settings(RSS_URL="")
    def test_rss_refuses_missing_configuration(self):
        with self.assertRaises(CommandError):
            call_command("sync_rss")

    def test_episode_archive_and_health(self):
        self.assertEqual(self.client.get("/healthz/").json(), {"status": "ok"})
        self.assertEqual(self.client.get("/api/episodes/latest/").status_code, 404)
        Episode.objects.create(title="One", published_date=timezone.now(), season_number=2)
        self.assertEqual(self.client.get("/api/episodes/seasons/").json(), [2])
        self.assertEqual(self.client.get("/api/episodes/?season_number=2").json()["count"], 1)
