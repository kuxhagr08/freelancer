from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Lead
import json

@csrf_exempt
def submit_lead(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'POST method only supported'}, status=405)
        
    try:
        # Handle regular form data or JSON data
        if request.content_type == 'application/json':
            data = json.loads(request.body)
            name = data.get('name', '').strip()
            email = data.get('email', '').strip()
            project_type = data.get('project_type', '').strip()
            message = data.get('message', '').strip()
        else:
            name = request.POST.get('name', '').strip()
            email = request.POST.get('email', '').strip()
            project_type = request.POST.get('project_type', '').strip()
            message = request.POST.get('message', '').strip()

        if not name or not email or not message:
            return JsonResponse({'error': 'Name, email, and message are required fields'}, status=400)

        # Create the lead entry
        lead = Lead.objects.create(
            name=name,
            email=email,
            project_type=project_type,
            message=message
        )

        return JsonResponse({
            'success': True,
            'message': f'Thank you {name}! Your inquiry has been saved successfully.',
            'lead_id': lead.id
        })

    except Exception as e:
        return JsonResponse({'error': f'Failed to submit form: {str(e)}'}, status=500)
