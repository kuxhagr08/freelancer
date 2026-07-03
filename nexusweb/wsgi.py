"""
WSGI config for nexusweb project.

It exposes the WSGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/wsgi/
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'nexusweb.settings')

application = get_wsgi_application()
app = application

# If running on Vercel and using SQLite /tmp database, automatically run migrations on startup
from django.conf import settings
if 'VERCEL' in os.environ and settings.DATABASES['default']['ENGINE'] == 'django.db.backends.sqlite3':
    db_path = str(settings.DATABASES['default']['NAME'])
    if 'tmp' in db_path:
        from django.core.management import call_command
        try:
            print("Auto-migrating temporary SQLite database in /tmp...")
            call_command('migrate', interactive=False)
        except Exception as e:
            print(f"Failed to auto-migrate: {e}")

