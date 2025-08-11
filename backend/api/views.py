from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Vehicle,ServiceRecord,Garage
from .serializers import VehicleSerializer, ServiceRecordSerializer
from . import blockchain


@api_view(["POST"])
def register_vehicle(request):
    vin = request.data.get("vin")
    owner = request.data.get("owner")
    if not vin or not owner:
        return Response({"error": "vin and owner required"}, status=status.HTTP_400_BAD_REQUEST)

    # store in DB
    vehicle, created = Vehicle.objects.get_or_create(vin=vin, defaults={"owner_address": owner})
    if not created:
        vehicle.owner_address = owner
        vehicle.save()

    # write to blockchain
    try:
        receipt = blockchain.register_vehicle_onchain(vin, owner)
        return Response({"message": "registered", "tx": receipt.transactionHash.hex()})
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(["POST"])
def transfer_ownership(request):
    vin = request.data.get("vin")
    new_owner=request.data.get("new_owner")

    if not vin or not new_owner:
        return Response({"error":"vin and new_owner required"},status=status.HTTP_400_BAD_REQUEST)
    

    try:
        vehicle =Vehicle.objects.get(vin=vin)
    except Vehicle.DoesNotExist:
        return Response({"error":"vehicle not found"},status=status.HTTP_404_NOT_FOUND)
    
    try:
        receipt=blockchain.transfer_ownership_onchain(vin,new_owner)

        vehicle.owner_address=new_owner

        vehicle.save()
        return Response({"message":"ownership transferred","tx":receipt.transactionHash.hex()})
    except Exception as e:
        return Response({"error":str(e)},status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["GET"])
def vehicle_history(request,vin):
    try:
        vehicle =Vehicle.objects.get(vin=vin)
    except Vehicle.DoesNotExist:
        return Response({"error":"vehicle not found"},status=status.HTTP_404_NOT_FOUND)

    recs = vehicle.service_records.all().order_by("-created_at")
    ser=ServiceRecordSerializer(recs,many=True)

    onchain = blockchain.get_history_onchain(vin)

    payload ={
        "vin":vehicle.vin,
        "current_owner":vehicle.owner_address,
        "service_records":ser.data,
        "onchain_history":onchain
    }
    return Response(payload)