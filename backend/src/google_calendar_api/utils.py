from google.oauth2.credentials import Credentials
from .models import GoogleCredentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from plays.models import Play

from .serializers import EventSerializer, DeleteEventSerializer


class GoogleAuthError(Exception):
    pass


def get_calendar_service(user):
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


def create_meeplefy_calendar(user):
    service, creds_obj = get_calendar_service(user)

    calendar_list = service.calendarList().list().execute()
    meeplefy_calendar = next(
        (cal for cal in calendar_list.get('items', []) if cal['summary'] == 'Meeplefy'),
        None
    )

    if meeplefy_calendar:
        creds_obj.calendar_id = meeplefy_calendar['id']
        creds_obj.save()
        return creds_obj.calendar_id, False  # already existed

    created = service.calendars().insert(body={
        'summary': 'Meeplefy',
        'timeZone': 'Europe/Madrid'
    }).execute()

    calendar_id = created['id']
    creds_obj.calendar_id = calendar_id
    creds_obj.save()
    return calendar_id, True


def list_calendar_events(user):
    service, creds_obj = get_calendar_service(user)
    if not creds_obj.calendar_id:
        raise GoogleAuthError("No calendar_id associated with user.")

    events_result = service.events().list(
        calendarId=creds_obj.calendar_id,
        singleEvents=True,
        orderBy='startTime'
    ).execute()

    events = events_result.get('items', [])
    return [{
        'id': ev['id'],
        'title': ev.get('summary'),
        'description': ev.get('description'),
        'start': ev['start'].get('dateTime') or ev['start'].get('date'),
        'end': ev['end'].get('dateTime') or ev['end'].get('date'),
        'html_link': ev.get('htmlLink')
    } for ev in events]


def create_calendar_event(user, title, description, start, end, play_id, attendees=None):
    service, creds_obj = get_calendar_service(user)
    calendar_id = creds_obj.calendar_id

    if not calendar_id:
        create_meeplefy_calendar(user)
        service, creds_obj = get_calendar_service(user)
        calendar_id = creds_obj.calendar_id

    event = {
        'summary': title,
        'description': description,
        'start': {'dateTime': start, 'timeZone': 'Europe/Madrid'},
        'end': {'dateTime': end, 'timeZone': 'Europe/Madrid'},
    }

    created_event = service.events().insert(calendarId=calendar_id, body=event).execute()
    # Save the event ID to the Play model if play_id is provided
    if play_id:
        play = Play.objects.get(id=play_id)
        play.google_event_id = created_event.get('id')
        play.save()
    return created_event


def delete_calendar_event(user, event_id):
    service, creds_obj = get_calendar_service(user)
    if not creds_obj.calendar_id:
        raise GoogleAuthError("No calendar found.")

    service.events().delete(calendarId=creds_obj.calendar_id, eventId=event_id).execute()


def delete_meeplefy_calendar(user):
    service, creds_obj = get_calendar_service(user)
    print(f"Deleting calendar for user: {user.username}, creds_obj: {creds_obj}")

    calendar_id = creds_obj.calendar_id
    if not calendar_id:
        raise GoogleAuthError("No calendar_id to delete.")

    try:
        service.calendars().delete(calendarId=calendar_id).execute()
        creds_obj.calendar_id = None
        creds_obj.save()
    except Exception as e:
        raise Exception(f"Failed to delete calendar: {str(e)}")


def update_calendar_event(user, event_id, title, description, start, end):
    service, creds_obj = get_calendar_service(user)

    if not creds_obj.calendar_id:
        raise GoogleAuthError("User has no calendar configured.")

    event = {
        'summary': title,
        'description': description,
        'start': {'dateTime': start, 'timeZone': 'Europe/Madrid'},
        'end': {'dateTime': end, 'timeZone': 'Europe/Madrid'},
    }

    updated_event = service.events().patch(
        calendarId=creds_obj.calendar_id,
        eventId=event_id,
        body=event
    ).execute()

    return updated_event
