from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST
from .models import ScoreRecord
from django.views.decorators.csrf import csrf_exempt
import json

@require_GET
def leaderboard(request):
    records = ScoreRecord.objects.all()[:10]

    results = []
    for record in records:
        results.append({
            'player_name': record.player_name,
            'score': record.score,
            'height': record.height,
            'created_at': record.created_at.isoformat()
        })

    return JsonResponse({'records': results})

@csrf_exempt
@require_POST
def submit_score(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {'error': 'Тело запроса должно быть корректным JSON'},
            status=400
        )

    if not isinstance(data, dict):
        return JsonResponse(
            {'error': 'Ожидался JSON-объект'},
            status=400
        )

    player_name = data.get('player_name')
    score = data.get('score')
    height = data.get('height')

    if not isinstance(player_name, str):
        return JsonResponse({'error': 'Имя должно быть текстом'}, status=400)

    player_name = player_name.strip()
    if not player_name or len(player_name) > 30:
        return JsonResponse({'error': 'Имя должно содержать от 1 до 30 символов'}, status=400)

    record = ScoreRecord.objects.update_or_create(
        defaults={
            "score": score,
            "height": height
        },
        player_name = player_name,
    )[0]

    return JsonResponse({
        'id': record.id,
            'player_name': record.player_name,
            'score': record.score,
            'height': record.height,
            'created_at': record.created_at.isoformat(),
        },
        status=201
    )
