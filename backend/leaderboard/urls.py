from django.urls import path
from . import views

urlpatterns = [
    path('leaderboard/', views.leaderboard, name='leaderboard'),
    path('leaderboard/submit/', views.submit_score, name='submit_score')
]