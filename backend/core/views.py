from django.http import JsonResponse

def index(request):
    return JsonResponse({
        "message": "User Management API",
        "base_path": "/api/"
    })

def health(request):
    return JsonResponse({"status": "ok"})
