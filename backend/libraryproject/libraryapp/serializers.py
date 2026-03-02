from rest_framework import serializers
from rest_framework.decorators import permission_classes
from rest_framework.parsers import MultiPartParser, FormParser

from .models import User, LearningMaterial, USER_ROLE, Tag, File, Receipt, Major, Rating, Comment, Borrow
import os

from .perms import IsStudentUser


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'username', 'password', 'role', 'avatar', 'is_active']
        extra_kwargs = {
            'password': {
                'write_only': True
            }
        }


    def create(self, validated_data):
        u = User(**validated_data)
        u.set_password(u.password)
        if u.role == USER_ROLE.Librarian.value:
            u.is_active = False
        else:
            u.is_active = True

        if u.is_superuser:
            u.role = USER_ROLE.Admin.value
        u.save()

        return u

    def to_representation(self, instance):
        data = super().to_representation(instance)

        try:
            data['avatar'] = instance.avatar.url if instance.avatar else ''
        except:
            data['avatar'] = ''

        return data


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = "__all__"


class MajorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Major
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['name']=data['name'].capitalize()
        return data


class FileSerializer(serializers.ModelSerializer):
    class Meta:
        model = File
        fields = "__all__"

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        if instance.data:
            rep['data'] = instance.data.url
        return rep


class LearningMaterialSerializer(serializers.ModelSerializer):
    subject = TagSerializer(many=True, read_only=True)
    subject_ids = serializers.PrimaryKeyRelatedField(queryset=Tag.objects.all(), source='subject', write_only=True, many=True, required=False)
    major = MajorSerializer(read_only=True)
    major_id = serializers.PrimaryKeyRelatedField(queryset=Major.objects.all(), source='major', write_only=True, required=False)

    class Meta:
        model = LearningMaterial
        fields ='__all__'

    def create(self, validated_data):
        return super().create(validated_data)

    def update(self, instance, validated_data):
        return super().update(instance, validated_data)
    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        if instance.thumbnail:
            if isinstance(instance.thumbnail, str):
                data["thumbnail"] = instance.thumbnail
            elif hasattr(instance.thumbnail, "url"):
                data["thumbnail"] = instance.thumbnail.url
            else:
                data["thumbnail"] = None
        file_qs = File.objects.filter(learning_material_id=instance.id, is_active=True).order_by("id")
        data["files"] = FileSerializer(file_qs, many=True, context=self.context).data
        if instance.is_premium and request.user.is_authenticated:
            if request.user.role ==USER_ROLE.Admin.value or USER_ROLE.Librarian.value and request.user.is_active==True:
                return data
            if not Receipt.objects.filter(user=request.user, learning_material_id=instance.id).exists():
                data['files'] = []

        return data

class ReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Receipt
        fields = '__all__'

class RatingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rating
        fields = ['id', 'user', 'learning_material', 'comment', 'rate', 'created_date']
        read_only_fields = ['user', 'learning_material']

class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    replies = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'user', 'content', 'created_date', 'replies', 'parent']
        read_only_fields = ['user', 'replies']

    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True, context=self.context).data
        return []


class BorrowSerializer(serializers.ModelSerializer):
    material = LearningMaterialSerializer(read_only=True)

    class Meta:
        model = Borrow
        fields = ['id', 'material', 'date_return', 'created_date', 'is_active']
        read_only_fields = ['id', 'material', 'created_date', 'is_active']