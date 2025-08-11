from django.urls import path
from . import views

urlpatterns = [
    path("register_vehicle/", views.register_vehicle),
    path("add_service_record/", views.add_service_record),
    path("transfer_ownership/", views.transfer_ownership),
    path("vehicle_history/<str:vin>/", views.vehicle_history),
]
