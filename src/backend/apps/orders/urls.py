from django.urls import path
from . import views

urlpatterns = [
    path("orders/", views.order_list),
    path("orders/create/", views.create_order),
    path("orders/<uuid:order_id>/", views.order_detail),
    path("orders/<uuid:order_id>/pay/", views.pay_order),
    path("tariff/<int:tariff>/", views.tariff_info),
]
