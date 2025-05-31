from django.db import transaction
import datetime
from plays import models as plays_models
from boardgame import models as boardgame_models
from google_calendar_api.utils import create_calendar_event, GoogleAuthError


def update_play_data(play, data, user):
    with transaction.atomic():
        play.boardgame = boardgame_models.Boardgame.objects.get(id=data['boardgame'])
        play.date = datetime.datetime.fromisoformat(data['date'])
        play.save()

        # Set players for the play
        set_players(play, data['players'])

        # Delete old data
        plays_models.RoundScore.objects.filter(round__play=play).delete()
        plays_models.Round.objects.filter(play=play).delete()
        plays_models.PlayerScore.objects.filter(play=play).delete()

        # Create new data
        try:
            player_scores = create_player_scores(play, data['players'], user)
        except Exception as err:
            raise ValueError(f"Error creating player scores: {str(err)}")

        create_rounds_and_scores(play, player_scores, data['players'], data['rounds'])


def create_player_scores(play, players_data, user):
    player_scores = {}
    for player_data in players_data:
        player_id = player_data.get('player')
        player = plays_models.Player.objects.get(id=player_id)
        score = plays_models.PlayerScore.objects.create(play=play, player=player)
        player_scores[player_id] = score
    return player_scores


def create_rounds_and_scores(play, player_scores, players_data, rounds):
    for i in range(rounds):
        round_obj = plays_models.Round.objects.create(play=play, round_number=i + 1)
        for player_data in players_data:
            player_id = player_data.get('player')
            score_value = player_data['scores'][i] if i < len(player_data['scores']) else 0
            plays_models.RoundScore.objects.create(
                round=round_obj,
                player_score=player_scores[player_id],
                score=score_value
            )


def set_players(play, players_data):
    """
    Sets players for a play using a list of player dicts like:
    [{'player': 5, 'scores': [...]}, ...]
    Only sets valid players (existing in DB).
    """
    player_ids = [p.get('player') for p in players_data if 'player' in p]
    players = plays_models.Player.objects.filter(id__in=player_ids)
    if players:
        play.players.set(players)



def duplicate_game_for_users(original_play, user, data):
    """Creates duplicate plays for other users in the game who have accounts and links them via related_plays."""
    for player_data in data['players']:

        try:
            player = plays_models.Player.objects.get(id=player_data['player'])
            print('Duplicating play for player:', player)
            account_user = getattr(player, 'account_user', None)

            if account_user and account_user != user:
                with transaction.atomic():
                    duplicated_play = plays_models.Play.objects.create(
                        user=account_user,
                        boardgame=original_play.boardgame,
                        date=original_play.date
                    )

                    # Set players
                    set_players(duplicated_play, data['players'])

                    # Clone all play data
                    player_scores = create_player_scores(duplicated_play, data['players'],
                                                         account_user)
                    create_rounds_and_scores(duplicated_play, player_scores, data['players'],
                                             data['rounds'])

                    # Symmetrically link original and duplicated plays
                    duplicated_play.related_plays.add(original_play)

        except plays_models.Player.DoesNotExist:
            continue


def try_create_calendar_event(user, play, data):
    """
    Creates a Google Calendar event and attaches it to the play. Invites all players with an account.
    """
    try:
        usernames = []
        attendees = []

        for p in data['players']:
            try:
                player = plays_models.Player.objects.get(id=p['player'])
                if player.account_user:
                    usernames.append(player.account_user.email)
                    attendees.append({'email': player.account_user.email})
                else:
                    usernames.append(player.name)
            except Exception:
                usernames.append("Desconocido")
        event = create_calendar_event(
            user=user,
            title=f"Partida de {play.boardgame.name}",
            description=f"Jugadores: {', '.join(usernames)}",
            start=play.date.isoformat(),
            end=(play.date + datetime.timedelta(hours=2)).isoformat(),
            play_id=play.id,
            attendees=attendees
        )
        play.google_event_id = event['id']
        play.save()
        print("Evento de calendario creado y vinculado a la partida.", play.google_event_id)

    except GoogleAuthError:
        print("Usuario sin calendario vinculado.")
    except Exception as e:
        print("Error creando evento:", e)
