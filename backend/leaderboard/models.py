from django.db import models

class ScoreRecord(models.Model):
    player_name = models.CharField(max_length=30, unique=True)
    score = models.PositiveIntegerField()
    height = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-score', '-height', 'created_at']

    def __str__(self):
        return f"{self.player_name}: {self.score} очеов, {self.height} этажей"