from django.urls import path
from . import views
from .chatbot import chatbot_api

urlpatterns = [
    path('', views.home, name='home'),
    path('api/chat/', chatbot_api, name='chatbot_api'),
]
