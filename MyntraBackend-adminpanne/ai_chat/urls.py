

from django.urls import path
from .views import AIChatView, MapSessionView , get_chat_history

urlpatterns = [
    path('ai/chat/', AIChatView.as_view(), name='ai_chat'),
    path('ai/map-session/', MapSessionView.as_view(), name='map_session'),
    path('chat/<uuid:session_id>/', get_chat_history , name='chat_history'),
]