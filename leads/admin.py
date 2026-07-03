from django.contrib import admin
from .models import Lead

@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'project_type', 'created_at')
    list_filter = ('created_at', 'project_type')
    search_fields = ('name', 'email', 'message', 'project_type')
    readonly_fields = ('created_at',)
    date_hierarchy = 'created_at'
