"""
URL configuration for backendMyntra project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path , include
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

urlpatterns = [
    path('', include('django_prometheus.urls')), 
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    
    path(
        'api/schema/swagger-ui/',
        SpectacularSwaggerView.as_view(url_name='schema'),
        name='swagger-ui'
    ),
    
    path(
        'api/schema/redoc/',
        SpectacularRedocView.as_view(url_name='schema'),
        name='redoc'
    ),
    path('admin/', admin.site.urls),
    path('api/v1/users/', include('api.v1.users.urls')),
    path("api/v1/", include("categoryes.urls")),
    path("api/v1/", include("products.urls")),
    path("api/v1/", include("cart.urls")),
    path("api/v1/", include("addresses.urls")),
    path('api/v1/', include('orders.urls')),
    path("api/v1/", include("ai_chat.urls")),
    path("api/v1/", include("documents.urls")),
]


