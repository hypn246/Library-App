from django.db import models
from django.contrib.auth.models import AbstractUser
from cloudinary.models import CloudinaryField
from enum import Enum

class GENRE(Enum):
    PHYSICAL = 1
    DIGITAL = 2
    DVD = 3
    AUDIO = 4

class RATES(Enum):
    ONE = 1
    TWO = 2
    THREE = 3
    FOUR = 4
    FIVE = 5

class USER_ROLE(Enum):
    Admin = 1
    Librarian = 2
    Student = 3

class BaseModel(models.Model):
    created_date = models.DateTimeField(auto_now_add=True)
    updated_date = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True) 

    class Meta:
        abstract = True

class User(BaseModel, AbstractUser):
    avatar = CloudinaryField(default='https://res.cloudinary.com/dugqf3aqr/image/upload/v1767338943/9ae85f405bdf11f0a7b6d5c38c96eb0e_vsoulg.jpg')
    role = models.IntegerField(choices=[(r.value, r.name) for r in USER_ROLE], default=3)

    def __str__(self):
        return self.username

class Tag(BaseModel):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name


class Major(BaseModel):
    name = models.CharField(max_length=100, unique=True)
    def __str__(self):
        return self.name



class Rating(BaseModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=False)
    learning_material = models.ForeignKey('LearningMaterial', related_name="materials",on_delete=models.CASCADE, null=False)
    comment = models.TextField(max_length=500)
    rate = models.IntegerField(choices=[(r.value, r.name) for r in RATES])

    class Meta:
        unique_together = ('user', 'learning_material')

class Comment(BaseModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    learning_material = models.ForeignKey('LearningMaterial', on_delete=models.CASCADE, related_name='comments')
    content = models.TextField()
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')

    def __str__(self):
        return f"Comment by {self.user} on {self.learning_material}"

class File(BaseModel):
    name = models.CharField(max_length=50)
    data = models.FileField(upload_to='files/%Y/')
    learning_material = models.ForeignKey('LearningMaterial', on_delete=models.CASCADE, related_name='files')

    def __str__(self):
        return self.name
class LearningMaterial(BaseModel):
    title = models.CharField(max_length=50)
    description = models.CharField(max_length=3000)
    author = models.CharField(max_length=100)
    publish_year = models.IntegerField()
    genre = models.IntegerField(choices=[(g.value, g.name) for g in GENRE])
    thumbnail = CloudinaryField(default='https://res.cloudinary.com/dugqf3aqr/image/upload/v1767345321/bat4uiovxyqijh6pujch.png', null=True)

    major = models.ForeignKey(Major, on_delete=models.CASCADE, null=True)

    subject = models.ManyToManyField('Tag')

    is_borrowed = models.BooleanField(default=False)

    is_premium = models.BooleanField(default=False)
    price = models.IntegerField(null=True)

    avg_rating = models.FloatField(default=0.0)

    def __str__(self):
        return self.title

class Receipt(BaseModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=False)
    learning_material = models.ForeignKey(LearningMaterial, on_delete=models.CASCADE, null=False)
    price = models.IntegerField(null=False)
    def __str__(self):
        return self.id

class Interaction(BaseModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=False)

    class Meta:
        abstract = True

class Borrow(Interaction):
    material = models.ForeignKey(LearningMaterial, on_delete=models.CASCADE, null=False)
    date_return = models.DateField()
    def __str__(self):
        return self.id

class Access(Interaction):
    material = models.ForeignKey(LearningMaterial, on_delete=models.CASCADE, null=False, related_name="access")
    date_access = models.DateField()
    def __str__(self):
        return self.id
