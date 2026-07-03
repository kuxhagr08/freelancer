from django.urls import path
from . import views
from .chatbot import chatbot_api
from leads.views import submit_lead

urlpatterns = [
    path('', views.home, name='home'),
    path('api/chat/', chatbot_api, name='chatbot_api'),
    path('api/leads/submit/', submit_lead, name='submit_lead'),
]

