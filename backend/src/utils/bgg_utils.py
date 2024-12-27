

def convert_type(game):
    from boardgame.choices import TYPE_BOARDGAME_KEY, TYPE_EXPANSION_KEY
    if game.type == 'boardgameexpansion':
        return TYPE_BOARDGAME_KEY
    else:
        return TYPE_BOARDGAME_KEY
