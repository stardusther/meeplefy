import os

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from google.auth.transport.requests import Request
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import GoogleCredentials
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated

class GoogleOAuthViewSet(viewsets.ViewSet):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def url(self, request):
        flow = Flow.from_client_secrets_file(
            os.path.join('/app/credentials', 'credentials.json'),
            scopes=['https://www.googleapis.com/auth/calendar'],
        )

        flow.redirect_uri = 'http://localhost:3000/google/callback/'

        print("Redirect URI usado:", flow.redirect_uri)

        auth_url, _ = flow.authorization_url(
            access_type='offline',
            include_granted_scopes='true',
            prompt='consent'
        )

        return Response({'auth_url': auth_url})

    @action(detail=False, methods=['get'])
    def callback(self, request):

        code = request.GET.get('code')

        flow = Flow.from_client_secrets_file(
            os.path.join('/app/credentials', 'credentials.json'),
            scopes=['https://www.googleapis.com/auth/calendar'],
        )
        flow.redirect_uri = 'http://localhost:3000/google/callback/'
        print("Usando redirect_uri:", flow.redirect_uri)
        print("Usando code:", code)

        flow.fetch_token(code=code)
        creds = flow.credentials

        user = request.user

        google_creds, created = GoogleCredentials.objects.update_or_create(
            user=user,
            defaults={
                'token': creds.token,
                'refresh_token': creds.refresh_token,
                'token_uri': creds.token_uri,
                'client_id': creds.client_id,
                'client_secret': creds.client_secret,
                'scopes': ' '.join(creds.scopes)
            }
        )
        return Response(status=200)

    @action(detail=False, methods=['get'])
    def get_calendar_service_for_user(self, request):
        creds_obj = GoogleCredentials.objects.get(user=request.user)

        creds = Credentials(
            token=creds_obj.token,
            refresh_token=creds_obj.refresh_token,
            token_uri=creds_obj.token_uri,
            client_id=creds_obj.client_id,
            client_secret=creds_obj.client_secret,
            scopes=creds_obj.scopes.split()
        )

        # Refrescar si expirado
        if not creds.valid and creds.expired and creds.refresh_token:
            creds.refresh(Request())
            # Actualizar en base de datos
            creds_obj.token = creds.token
            creds_obj.save()

        return build('calendar', 'v3', credentials=creds)
