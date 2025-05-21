from rest_framework import serializers


class EventSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255)
    description = serializers.CharField(max_length=1000, required=False)
    start = serializers.DateTimeField()
    end = serializers.DateTimeField()
    play = serializers.IntegerField()


class DeleteEventSerializer(serializers.Serializer):
    event_id = serializers.CharField(max_length=255, required=True)
