from io import BytesIO

from django.core.exceptions import SuspiciousFileOperation
from django.http import FileResponse, Http404, HttpResponseBadRequest
from django.views.decorators.http import require_safe

from .models import MediaAsset
from .storage import DatabaseMediaStorage, MAX_BYTES, MediaUploadError, inspect_image


@require_safe
def serve_media(request, name):
    if len(name) > 255 or chr(92) in name or any(part in ('', '.', '..') for part in name.split('/')):
        raise Http404
    asset = MediaAsset.objects.filter(pk=name).first()
    if asset is not None:
        source, content_type = BytesIO(bytes(asset.data)), asset.content_type
    else:
        disk = DatabaseMediaStorage().disk
        try:
            if disk.size(name) > MAX_BYTES:
                raise Http404
            with disk.open(name, 'rb') as file:
                data = file.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                raise Http404
            source = BytesIO(data)
            content_type = inspect_image(source)
        except (OSError, SuspiciousFileOperation, MediaUploadError) as exc:
            raise Http404 from exc
    response = FileResponse(source, content_type=content_type)
    response.headers['Cache-Control'] = 'public, max-age=60'
    response.headers['Cross-Origin-Resource-Policy'] = 'cross-origin'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response


class UploadErrorMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_exception(self, request, exception):
        if isinstance(exception, MediaUploadError):
            return HttpResponseBadRequest(' '.join(exception.messages), content_type='text/plain; charset=utf-8')
