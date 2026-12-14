from django.apps import AppConfig, apps
from django.db import models, transaction
from django.db.models import Q
from django.db.models.signals import pre_save, post_save, post_delete


def image_names(instance):
    return {getattr(instance, f.attname).name for f in instance._meta.fields
            if isinstance(f, models.ImageField) and getattr(instance, f.attname)}


def remember_old_images(sender, instance, using, raw=False, **kwargs):
    if not raw and instance.pk:
        old = sender._base_manager.using(using).filter(pk=instance.pk).first()
        instance._previous_media_names = image_names(old) if old else set()


def queue_cleanup(names, using):
    if not names:
        return

    def cleanup():
        from .models import MediaAsset

        for name in names:
            asset = MediaAsset.objects.using(using).filter(pk=name)
            if not asset.exists():
                continue
            for model in apps.get_models():
                matches = Q()
                for field in model._meta.fields:
                    if isinstance(field, models.ImageField):
                        matches |= Q(**{field.name: name})
                if matches and model._base_manager.using(using).filter(matches).exists():
                    break
            else:
                asset.delete()

    transaction.on_commit(cleanup, using=using, robust=True)


def changed_images(sender, instance, using, raw=False, **kwargs):
    if not raw:
        queue_cleanup(getattr(instance, '_previous_media_names', set()) - image_names(instance), using)


def removed_images(sender, instance, using, **kwargs):
    queue_cleanup(image_names(instance), using)


class MediaAssetsConfig(AppConfig):
    name = 'media_assets'

    def ready(self):
        site_images = apps.get_model('core', 'SiteImages')
        pre_save.connect(remember_old_images, sender=site_images, dispatch_uid='site_images.old_media')
        post_save.connect(changed_images, sender=site_images, dispatch_uid='site_images.changed_media')
        post_delete.connect(removed_images, sender=site_images, dispatch_uid='site_images.deleted_media')
