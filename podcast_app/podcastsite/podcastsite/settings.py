from pathlib import Path
import os
from urllib.parse import parse_qs, unquote, urlparse
from dotenv import load_dotenv

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


# -----------------------------------------------------------------------------
# Security Settings
# -----------------------------------------------------------------------------
SECRET_KEY = os.getenv(
    "SECRET_KEY", "django-insecure-change-me-in-prod"
)
DEBUG = os.getenv("DEBUG", "True") == "True"
def env_list(name, default=""):
    return [value.strip() for value in os.getenv(name, default).split(",") if value.strip()]


ALLOWED_HOSTS = env_list("ALLOWED_HOSTS", "127.0.0.1,localhost")
if os.getenv("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(os.environ["RENDER_EXTERNAL_HOSTNAME"])
SECRET_PATH = os.getenv("SECRET_PATH", "batbatbat")
IS_HTTPS_USED = os.getenv("IS_HTTPS_USED", "True" if os.getenv("RENDER") else "False").lower() == "true"

if IS_HTTPS_USED:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_SECURE = True
    CSRF_TRUSTED_ORIGINS = [
        f"https://{host}" for host in ALLOWED_HOSTS if host != "*" and not host.startswith(".")
    ]
else:
    CSRF_COOKIE_SECURE = False
    SESSION_COOKIE_SECURE = False
    CSRF_TRUSTED_ORIGINS = []

CSRF_TRUSTED_ORIGINS.extend(env_list('CSRF_TRUSTED_ORIGINS'))

# Authentication Redirects
LOGIN_URL = '/login/'
LOGIN_REDIRECT_URL = '/panel/dashboard/'
LOGOUT_REDIRECT_URL = '/login/'

# --- CORS SETTINGS (For React) ---
# Allow requests from your React app (usually running on localhost:3000 or 5173)
CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS")
if DEBUG:
    CORS_ALLOWED_ORIGINS.extend([
        "http://localhost:3000", "http://localhost:5173",
        "http://127.0.0.1:3000", "http://127.0.0.1:5173",
    ])

DOMAIN_NAME = os.getenv("DOMAIN_NAME")
if DOMAIN_NAME:
    DOMAIN_NAME = DOMAIN_NAME.strip()
    
    CORS_ALLOWED_ORIGINS.extend([
        f"https://{DOMAIN_NAME}",       # https://example.com
        f"https://www.{DOMAIN_NAME}",   # https://www.example.com
        f"http://{DOMAIN_NAME}",        # http://example.com 
    ])


# CSRF life time
CSRF_COOKIE_AGE = 48 * 60 * 60  # 48 hours in seconds



# Application definition

INSTALLED_APPS = [
    "media_assets",
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Third-party apps
    'rest_framework',
    'corsheaders',
    'django_crontab',
    
    # Local apps
    'core',
    'podcast',
    'blog',
    'communication',
    
]

MIDDLEWARE = [
    "media_assets.views.UploadErrorMiddleware",
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    'core.middleware.PanelSecurityMiddleware',
]


# --- REST FRAMEWORK SETTINGS ---
REST_FRAMEWORK = {
    # Use standard JSON rendering
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
        # 'rest_framework.renderers.BrowsableAPIRenderer',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 10,
}



ROOT_URLCONF = 'podcastsite.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'podcastsite.wsgi.application'


# Database
if os.getenv("USE_SQLITE_DB_FOR_DEVELOPMENT", "False") == "True":
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }
elif os.getenv("DATABASE_URL"):
    db_url = urlparse(os.environ["DATABASE_URL"])
    if db_url.scheme not in {"postgres", "postgresql"}:
        raise ValueError("DATABASE_URL must use postgres:// or postgresql://")
    query = parse_qs(db_url.query)
    DATABASES = {"default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": unquote(db_url.path.lstrip("/")),
        "USER": unquote(db_url.username or ""),
        "PASSWORD": unquote(db_url.password or ""),
        "HOST": db_url.hostname or "",
        "PORT": db_url.port or 5432,
        "OPTIONS": {name: values[-1] for name, values in query.items() if name in {"sslmode", "channel_binding"}},
    }}
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.getenv('POSTGRES_DB'),
            'USER': os.getenv('POSTGRES_USER'),
            'PASSWORD': os.getenv('POSTGRES_PASSWORD'),
            'HOST': os.getenv('POSTGRES_HOST'),
            'PORT': os.getenv('POSTGRES_PORT'),
        }
    }


# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'Asia/Tehran'

USE_I18N = True

USE_TZ = True



# Default primary key field type
# https://docs.djangoproject.com/en/5.2/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


# --- Static & Media Files ---
STATIC_URL = 'static/'
# the directory where static files will be collected
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

STORAGES = {
    "default": {
        "BACKEND": "media_assets.storage.DatabaseMediaStorage",
    },
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}


RSS_URL = os.getenv("RSS_URL", "")

CRONJOBS = [
    ('0 */4 * * *', 'django.core.management.call_command', ['sync_rss']),
]
