from io import BytesIO

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.core.files.storage import FileSystemStorage, Storage
from django.db.models.functions import Length
from django.utils.encoding import filepath_to_uri
from PIL import Image, UnidentifiedImageError

from .models import MediaAsset

FORMATS = {'JPEG': 'image/jpeg', 'PNG': 'image/png', 'WEBP': 'image/webp',
           'GIF': 'image/gif', 'ICO': 'image/x-icon', 'AVIF': 'image/avif'}
MAX_BYTES = 8 * 1024 * 1024
MAX_PIXELS = 24_000_000


class MediaUploadError(ValidationError):
    pass


def inspect_image(file):
    try:
        image = Image.open(file)
        content_type = FORMATS.get(image.format)
        if not content_type or image.width * image.height > MAX_PIXELS:
            raise MediaUploadError('فرمت یا ابعاد تصویر پشتیبانی نمی‌شود.')
        image.verify()
        return content_type
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError, Image.DecompressionBombError) as exc:
        raise MediaUploadError('فایل تصویر معتبر نیست.') from exc
    finally:
        file.seek(0)


class DatabaseMediaStorage(Storage):
    """Keep uploaded images on Postgres; read pre-existing local files if available."""

    def __init__(self):
        self.disk = FileSystemStorage(location=settings.MEDIA_ROOT)

    def _open(self, name, mode='rb'):
        data = MediaAsset.objects.filter(pk=name).values_list('data', flat=True).first()
        if data is not None:
            return ContentFile(bytes(data), name=name)
        return self.disk.open(name, mode)

    def _save(self, name, content):
        limit_error = 'حجم تصویر نباید بیشتر از ۸ مگابایت باشد.'
        if getattr(content, 'size', 0) > MAX_BYTES:
            raise MediaUploadError(limit_error)
        content.seek(0)
        data = content.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise MediaUploadError(limit_error)
        content_type = inspect_image(BytesIO(data))
        while True:
            _, created = MediaAsset.objects.get_or_create(
                name=name, defaults={'data': data, 'content_type': content_type},
            )
            if created:
                return name
            name = self.get_available_name(name, max_length=len(name))

    def exists(self, name):
        return MediaAsset.objects.filter(pk=name).exists() or self.disk.exists(name)

    def delete(self, name):
        MediaAsset.objects.filter(pk=name).delete()

    def size(self, name):
        db_size = MediaAsset.objects.filter(pk=name).annotate(size=Length('data')).values_list('size', flat=True).first()
        return db_size if db_size is not None else self.disk.size(name)

    def url(self, name):
        return settings.MEDIA_URL.rstrip('/') + '/' + filepath_to_uri(name)
