#!/usr/bin/env bash
# exit on error
set -o errexit

# Install packages
pip install -r requirements.txt

# Convert static assets
python manage.py collectstatic --no-input

# Run migrations
python manage.py migrate

# Create superuser automatically if it does not exist
python manage.py shell -c "
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='kuxhagr').exists():
    User.objects.create_superuser('kuxhagr', 'kuxhagr08@gmail.com', '12345678')
    print('Superuser kuxhagr successfully created!')
else:
    print('Superuser kuxhagr already exists.')
"
