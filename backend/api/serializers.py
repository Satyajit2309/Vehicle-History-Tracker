from rest_framework import serializers
from .models import Vehicle,Garage,ServiceRecord

class ServiceRecordSerializer(serializers.ModelSerializer):
    garage_address=serializers.CharField(source="garage.address",read_only=True)

    class Meta:
        model=ServiceRecord
        fields=["id","description","ipfs_hash","created_at","garage_address"]


class VehicleSerializer(serializers.ModelSerializer):
    service_records=ServiceRecordSerializer(many=True,read_only=True)

    class Meta:
        model=Vehicle
        fields=["vin","owner_address","created_at","service_records"]