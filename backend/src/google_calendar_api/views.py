import os

from drf_yasg.utils import swagger_auto_schema
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from rest_framework import viewsets
from rest_framework.authentication import TokenAuthentication
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import GoogleCredentials
from .serializers import EventSerializer, DeleteEventSerializer
from plays.models import Play
from .utils import (
    create_meeplefy_calendar,
    delete_meeplefy_calendar,
    list_calendar_events,
    create_calendar_event,
    delete_calendar_event,
    update_calendar_event,
    GoogleAuthError
)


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

        # Generate the authorization URL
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

        flow.fetch_token(code=code)
        creds = flow.credentials

        user = request.user

        GoogleCredentials.objects.update_or_create(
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
    def create_calendar(self, request):
        try:
            calendar_id, created = create_meeplefy_calendar(request.user)
            msg = 'Calendario Meeplefy creado con éxito' if created else 'Ya existe un calendario Meeplefy'
            return Response({'message': msg, 'calendar_id': calendar_id},
                            status=201 if created else 200)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)

    @action(detail=False, methods=['get'], url_path='list_events')
    def list_events(self, request):
        try:
            events = list_calendar_events(request.user)
            return Response({'events': events}, status=200)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)
        except Exception as e:
            return Response({'error': 'Failed to fetch events.', 'details': str(e)}, status=500)

    @swagger_auto_schema(method='post', request_body=EventSerializer)
    @action(detail=False, methods=['post'])
    def create_event(self, request):
        try:
            event = create_calendar_event(
                user=request.user,
                title=request.data.get('title'),
                description=request.data.get('description', ''),
                start=request.data.get('start'),
                end=request.data.get('end'),
                play_id=request.data.get('play')
            )
            return Response({
                'message': 'Evento creado con éxito',
                'event_id': event.get('id'),
                'html_link': event.get('htmlLink')
            }, status=201)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)
        except Exception as e:
            return Response({'error': 'Failed to create event.', 'details': str(e)}, status=500)

    @swagger_auto_schema(method='patch', request_body=EventSerializer)
    @action(detail=False, methods=['patch'])
    def update_event(self, request):
        try:
            event_id = request.data.get('event_id')
            if not event_id:
                return Response({'error': 'Missing event_id'}, status=400)

            updated = update_calendar_event(
                user=request.user,
                event_id=event_id,
                title=request.data.get('title'),
                description=request.data.get('description', ''),
                start=request.data.get('start'),
                end=request.data.get('end')
            )

            return Response({
                'message': 'Evento actualizado con éxito',
                'event_id': updated['id'],
                'html_link': updated.get('htmlLink')
            }, status=200)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)
        except Exception as e:
            return Response({'error': 'Failed to update event.', 'details': str(e)}, status=500)

    @swagger_auto_schema(method='delete', request_body=DeleteEventSerializer)
    @action(detail=False, methods=['delete'])
    def delete_event(self, request):
        event_id = request.data.get('event_id')

        try:
            delete_calendar_event(request.user, event_id)
            return Response({'message': 'Successfully deleted event.'}, status=200)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)
        except Exception as e:
            return Response({'error': 'Failed to delete event.', 'details': str(e)}, status=500)

    @action(detail=False, methods=['delete'])
    def delete_calendar(self, request):
        try:
            delete_meeplefy_calendar(request.user)
            return Response({'message': 'Calendario Meeplefy eliminado con éxito.'}, status=200)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

    @action(detail=False, methods=['delete'])
    def disconnect_calendar(self, request):
        user = request.user
        try:
            delete_meeplefy_calendar(request.user)
            creds = GoogleCredentials.objects.get(user=user)
            creds.delete()
            return Response({'message': 'Cuenta de Google Calendar desconectada correctamente.'},
                            status=200)
        except GoogleCredentials.DoesNotExist:
            return Response({'error': 'No hay una cuenta conectada.'}, status=404)

    @action(detail=False, methods=['get'])
    def is_connected(self, request):
        exists = GoogleCredentials.objects.filter(user=request.user).exists()
        return Response({'connected': exists})
