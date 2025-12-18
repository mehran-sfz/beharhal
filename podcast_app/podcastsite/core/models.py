# core/models.py
from django.db import models
from .tools import generate_sha256_name

class PodcastInfo(models.Model):
    # Stores general settings about the podcast/site
    title = models.CharField(max_length=255, default="My Podcast")
    description = models.TextField()
    how_its_started = models.TextField(blank=True, null=True)
    stablishment_date = models.DateField(blank=True, null=True)
    main_cover = models.ImageField(upload_to=generate_sha256_name)
    
    # Social Media for the brand
    instagram_link = models.URLField(blank=True, null=True)
    telegram_link = models.URLField(blank=True, null=True)
    castbox_link = models.URLField(blank=True, null=True)
    spotify_link = models.URLField(blank=True, null=True)
    x_link = models.URLField(blank=True, null=True)
    apple_podcasts_link = models.URLField(blank=True, null=True)
    youtube_link = models.URLField(blank=True, null=True)

    class Meta:
        verbose_name_plural = "Podcast Info"

    def __str__(self):
        return self.title


class DonationLink(models.Model):
    # Links for donation platforms
    platform_name = models.CharField(max_length=50) # e.g., 'Hamibash'
    url = models.URLField()
    icon = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.platform_name


class Person(models.Model):
    # Shared model for Hosts, Guests, and Team Members
    ROLE_CHOICES = (
        ('میزبان', 'میزبان'),
        ('عضو تیم', 'عضو تیم'),
    )
    
    full_name = models.CharField(max_length=100)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='عضو تیم')
    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True)
    
    instagram_url = models.URLField(blank=True, null=True)
    x_url = models.URLField(blank=True, null=True)
    linkedin_url = models.URLField(blank=True, null=True)
    website_url = models.URLField(blank=True, null=True)

    def __str__(self):
        return self.full_name
    
    
class SiteImages(models.Model):
    # 1. Identity
    logo = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="لوگوی سایت (ترجیحا PNG)")
    favicon = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="آیکون کوچک مرورگر")

    # 2. Backgrounds
    main_background = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="تصویر پس‌زمینه اصلی (Hero)")
    middle_background = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="تصویر میانی صفحه (Parallax)")

    # 3. Tabs / Sections
    tab_header_1 = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="تصویر هدر تب اول")
    tab_header_2 = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="تصویر هدر تب دوم")
    tab_header_3 = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="تصویر هدر تب سوم")

    # 4. Spares (Zapas)
    promo_banner = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="بنر تبلیغاتی یا زاپاس ۱")
    extra_image_1 = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="تصویر زاپاس ۲")
    extra_image_2 = models.ImageField(upload_to=generate_sha256_name, blank=True, null=True, help_text="تصویر زاپاس ۳")

    class Meta:
        verbose_name_plural = "Site Images"

    def __str__(self):
        return "تصاویر سایت"