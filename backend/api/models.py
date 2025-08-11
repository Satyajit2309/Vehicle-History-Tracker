from django.db import models

# Create your models here.


class Vehicle(models.Model):
    vin =models.CharField(max_length=17,unique=True)
    owner_address=models.CharField(max_length=128)
    created_at=models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.vin
    

class Garage(models.Model):
    name= models.CharField(max_length=200)
    address=models.CharField(max_length=128)
    verified=models.BooleanField(default=False)
    created_at=models.DateTimeField(auto_now_add=True)


class ServiceRecord(models.Model):
    vehicle=models.ForeignKey(Vehicle,related_name="service_records",on_delete=models.CASCADE)
    garage=models.ForeignKey(Garage,null=True,blank=True,on_delete=models.SET_NULL)
    description=models.TextField()
    ipfs_hash=models.CharField(max_length=256,null=True,blank=True)
    created_at=models.DateTimeField(auto_now_add=True)

    