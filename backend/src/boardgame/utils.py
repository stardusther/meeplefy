from boardgame import models as boardgame_models
import requests
from rest_framework import status
from urllib.parse import urlparse


def get_prices(boardgame):
    """
    Get the prices for a boardgame from preciosjuegosdemesa.com
    :param boardgame:
    :return:
    """

    url = 'https://preciosjuegosdemesa.es/api/info'

    if boardgame.bgg_id:
        params = {
            'eid': [boardgame.bgg_id],
            'destination': 'ES',
            'currency': 'EUR',
            'locale': 'es',
            'preferred_language': 'ES'
        }
        response = requests.get(url, params)

        if response.status_code == status.HTTP_200_OK:
            data = response.json()

            # Filtrar precios por país (ES)
            games_es = []
            for item in data.get('items', []):
                es_prices = [price for price in item.get('prices', []) if
                             price.get('country') == 'ES']
                if es_prices:
                    item['prices'] = es_prices  # mantener solo los precios de ES
                    games_es.append(item)

            # Delete previous data
            boardgame.prices.all().delete()

            for item in games_es:
                for price in item.get('prices', []):
                    store_url = price['link']

                    try:
                        store_response = requests.get(store_url, allow_redirects=True,
                                                      timeout=5)
                        final_url = store_response.url
                        parsed_url = urlparse(final_url)
                        store_name = parsed_url.netloc.replace('www.', '')
                    except requests.RequestException:
                        store_name = None
                        final_url = store_url  # fallback

                    try:
                        boardgame_models.BoardgamePrice.objects.create(
                            boardgame=boardgame,
                            total_price=price['price'],
                            base_price=price['product'],
                            shipping=price.get('shipping') or None,
                            discount=price.get('discount') or None,
                            link=final_url,
                            store_name=store_name,
                            stock=True if price['stock'] == 'Y' else False if price[
                                                                                  'stock'] == 'N' else None
                        )
                    except Exception as e:
                        print(f"Error creating price for {boardgame.name}: {e}")
                        continue

            return boardgame.prices.all()
