from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.conf import settings
from django.test import TestCase, override_settings
from PIL import Image

from .models import MediaAsset


def png():
    buffer = BytesIO()
    Image.new('RGB', (12, 9), (34, 91, 77)).save(buffer, 'PNG')
    return buffer.getvalue()


@override_settings(DEBUG=False, ALLOWED_HOSTS=['testserver'], SECURE_SSL_REDIRECT=False, STORAGES={**settings.STORAGES, 'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'}})
class MediaTests(TestCase):
    def setUp(self):
        self.client.force_login(get_user_model().objects.create_superuser(username='admin', password='unused'))

    def test_upload_preview_absolute_public_url_and_clear(self):
        page = '/panel/settings/images/'
        payload = png()
        upload = SimpleUploadedFile('hero.png', payload, content_type='image/png')
        self.assertRedirects(self.client.post(page, {'main_background': upload}, secure=True), page)
        url = self.client.get('/api/site-images/', secure=True).json()['main_background']
        self.assertTrue(url.startswith('https://testserver/media/'))
        path = urlsplit(url).path
        self.assertContains(self.client.get(page), 'main_background-clear')
        self.assertContains(self.client.get(page), path)
        image = self.client.get(path, secure=True)
        self.assertEqual(image.status_code, 200)
        self.assertEqual(image.headers['Content-Type'], 'image/png')
        self.assertEqual(image.headers['Cross-Origin-Resource-Policy'], 'cross-origin')
        self.assertEqual(b''.join(image.streaming_content), payload)
        with self.captureOnCommitCallbacks(execute=True):
            self.assertRedirects(self.client.post(page, {'main_background-clear': 'on'}), page)
        self.assertIsNone(self.client.get('/api/site-images/').json()['main_background'])
        self.assertEqual(self.client.get(path).status_code, 404)
        self.assertEqual(MediaAsset.objects.count(), 0)

    def test_invalid_upload_creates_no_asset(self):
        page = '/panel/settings/images/'
        upload = SimpleUploadedFile('pretend.png', b'<html>invalid</html>', content_type='image/png')
        self.assertEqual(self.client.post(page, {'logo': upload}).status_code, 200)
        self.assertFalse(MediaAsset.objects.exists())

    def test_legacy_raster_media_served_but_unrelated_files_are_not(self):
        with TemporaryDirectory() as root, override_settings(MEDIA_ROOT=root):
            Path(root, 'legacy.png').write_bytes(png())
            Path(root, 'legacy.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
            response = self.client.get('/media/legacy.png')
            self.assertEqual(response.status_code, 200)
            self.assertEqual(b''.join(response.streaming_content), png())
            self.assertEqual(self.client.get('/media/legacy.svg').status_code, 404)
