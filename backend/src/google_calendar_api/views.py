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


class GoogleAuthError(Exception):
    pass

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

    def __get_calendar_service(self, user):
        try:
            creds_obj = GoogleCredentials.objects.get(user=user)
        except GoogleCredentials.DoesNotExist:
            raise GoogleAuthError("No Google credentials found for this user.")

        creds = Credentials(
            token=creds_obj.token,
            refresh_token=creds_obj.refresh_token,
            token_uri=creds_obj.token_uri,
            client_id=creds_obj.client_id,
            client_secret=creds_obj.client_secret,
            scopes=creds_obj.scopes.split()
        )

        if not creds.valid and creds.expired and creds.refresh_token:
            creds.refresh(Request())
            creds_obj.token = creds.token
            creds_obj.save()

        return build('calendar', 'v3', credentials=creds), creds_obj

    @action(detail=False, methods=['get'])
    def create_calendar(self, request):
        try:
            service, creds_obj = self.__get_calendar_service(request.user)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)

        # Search for the 'Meeplefy' calendar on the user's calendar list
        calendar_list = service.calendarList().list().execute()
        meeplefy_calendar = next(
            (cal for cal in calendar_list.get('items', []) if cal['summary'] == 'Meeplefy'),
            None
        )

        if meeplefy_calendar:
            return Response({'message': 'Ya existe un calendario Meeplefy',
                             'calendar_id': meeplefy_calendar['id']})

        # Create the calendar
        created_calendar = service.calendars().insert(body={
            'summary': 'Meeplefy',
            'timeZone': 'Europe/Madrid',
        }).execute()

        calendar_id = created_calendar['id']
        creds_obj.calendar_id = calendar_id
        creds_obj.save()

        return Response(
            {'message': 'Calendario Meeplefy creado con éxito', 'calendar_id': calendar_id},
            status=201)

    @action(detail=False, methods=['get'], url_path='list_events')
    def list_events(self, request):
        try:
            service, creds_obj = self.__get_calendar_service(request.user)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)

        calendar_id = creds_obj.calendar_id
        if not calendar_id:
            return Response({'error': 'No Meeplefy calendar found.'}, status=400)

        try:
            events_result = service.events().list(
                calendarId=calendar_id,
                singleEvents=True,
                orderBy='startTime'
            ).execute()
            events = events_result.get('items', [])
        except Exception as e:
            return Response({'error': 'Failed to fetch events.', 'details': str(e)}, status=500)

        # Solo devolver datos útiles
        simplified = [{
            'id': ev['id'],
            'title': ev.get('summary'),
            'description': ev.get('description'),
            'start': ev['start'].get('dateTime') or ev['start'].get('date'),
            'end': ev['end'].get('dateTime') or ev['end'].get('date'),
            'html_link': ev.get('htmlLink')
        } for ev in events]

        return Response({'events': simplified}, status=200)

    @swagger_auto_schema(method='post', request_body=EventSerializer)
    @action(detail=False, methods=['post'])
    def create_event(self, request):
        try:
            service, creds_obj = self.__get_calendar_service(request.user)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)

        calendar_id = creds_obj.calendar_id
        if not calendar_id:
            return Response({'error': 'No Meeplefy calendar found. Please create one first.'},
                            status=400)

        title = request.data.get('title', None)
        description = request.data.get('description', '')
        start = request.data.get('start', None)
        end = request.data.get('end', None)

        if not all([title, start, end]):
            return Response({'error': 'Missing required fields (title, start, end).'}, status=400)

        event = {
            'summary': title,
            'description': description,
            'start': {'dateTime': start, 'timeZone': 'Europe/Madrid'},
            'end': {'dateTime': end, 'timeZone': 'Europe/Madrid'},
        }

        # Try to create the event
        try:
            created_event = service.events().insert(calendarId=calendar_id, body=event).execute()
        except Exception as e:
            return Response({'error': 'Failed to create event.', 'details': str(e)}, status=500)

        # If the event was created successfully, update the play's event_id
        play_id = request.data.get('play', None)
        if play_id:
            try:
                play = Play.objects.get(id=play_id)
                play.event_id = created_event['id']
                play.save()
            except Play.DoesNotExist:
                return Response({'error': 'Play not found.'}, status=404)

        return Response({
            'message': 'Evento creado con éxito',
            'event_id': created_event['id'],
            'html_link': created_event.get('htmlLink')
        }, status=201)

    @swagger_auto_schema(method='delete', request_body=DeleteEventSerializer)
    @action(detail=False, methods=['delete'])
    def delete_event(self, request):
        try:
            service, creds_obj = self.__get_calendar_service(request.user)
        except GoogleAuthError as e:
            return Response({'error': str(e)}, status=404)

        calendar_id = creds_obj.calendar_id
        if not calendar_id:
            return Response({'error': 'No calendar found.'}, status=400)

        event_id = request.data.get('event_id', None)
        if not event_id:
            return Response({'error': 'Missing event_id in query params.'}, status=400)

        try:
            service.events().delete(calendarId=calendar_id, eventId=event_id).execute()
        except Exception as e:
            return Response({'error': 'Failed to delete event.', 'details': str(e)}, status=500)

        return Response({'message': 'Evento eliminado con éxito.'}, status=200)
