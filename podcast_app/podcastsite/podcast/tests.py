from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.conf import settings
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


@override_settings(SECURE_SSL_REDIRECT=False, STORAGES={**settings.STORAGES, 'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'}})
class RSSPanelTests(TestCase):
    page = '/panel/podcast/rss/'

    def setUp(self):
        from django.contrib.auth import get_user_model
        self.user_model = get_user_model()

    def test_staff_superuser_can_save_update_and_import(self):
        from .models import RSSFeedSettings

        self.client.force_login(self.user_model.objects.create_superuser(username='admin', password='unused'))
        self.assertContains(self.client.get(self.page), 'تنظیمات RSS')
        bad = self.client.post(self.page, {'url': 'https://127.0.0.1/feed'})
        self.assertContains(bad, 'لینک مستقیم و عمومی')
        self.assertFalse(RSSFeedSettings.objects.exists())
        for url in ('https://feeds.example.com/one.xml', 'https://feeds.example.com/two.xml'):
            self.assertRedirects(self.client.post(self.page, {'url': url}), self.page)
            self.assertEqual(RSSFeedSettings.objects.get().url, url)
        self.assertEqual(RSSFeedSettings.objects.count(), 1)
        payload = b"""<rss version="2.0"><channel><title>Podcast</title>
          <item><title>Example</title><guid isPermaLink="false">example</guid>
            <pubDate>Fri, 04 Dec 2026 10:00:00 GMT</pubDate>
            <enclosure url="https://example.com/audio.mp3" type="audio/mpeg" length="20" />
          </item></channel></rss>"""
        with patch('podcast.management.commands.sync_rss.fetch_public_feed', return_value=payload) as fetch:
            self.assertRedirects(self.client.post(self.page, {'action': 'import'}), self.page)
        self.assertEqual(Episode.objects.get(guid='example').title, 'Example')
        fetch.assert_called_once_with('https://feeds.example.com/two.xml')

    def test_anonymous_and_non_admin_cannot_save(self):
        from .models import RSSFeedSettings

        post = {'url': 'https://feeds.example.com/feed'}
        self.assertEqual(self.client.post(self.page, post).status_code, 302)
        self.client.force_login(self.user_model.objects.create_user(username='ordinary', password='unused'))
        self.assertEqual(self.client.post(self.page, post).status_code, 403)
        self.assertFalse(RSSFeedSettings.objects.exists())

    def test_private_feed_cannot_be_fetched(self):
        from .rss_fetch import FeedFetchError, fetch_public_feed

        with patch('podcast.rss_fetch.socket.getaddrinfo', return_value=[(2, 1, 6, '', ('127.0.0.1', 443))]), \
                patch('podcast.rss_fetch.urllib3.HTTPSConnectionPool') as outbound:
            with self.assertRaises(FeedFetchError):
                fetch_public_feed('https://feeds.example.com/rss')
        outbound.assert_not_called()
