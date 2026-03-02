from datetime import datetime

from django.contrib.auth.models import AnonymousUser
from rest_framework import viewsets, generics, permissions, status, parsers
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.db import models
from libraryapp.models import User, USER_ROLE, LearningMaterial, Receipt, File, Rating, Comment, Borrow, Access, Major, Tag
from libraryapp import serializers, paginators
import cloudinary.uploader

from libraryapp.perms import IsAdminUser, IsStudentUser,IsLibrarianUser
from django.db import IntegrityError
from django.db.models import Count, Sum, Max
from libraryapp.models import GENRE
from libraryapp.config import IS_ACTIVE

class RecieptView(viewsets.ViewSet, generics.ListAPIView):
    queryset = Receipt.objects.all()
    serializer_class = serializers.ReceiptSerializer
    def get_permissions(self):
       return [IsAuthenticated()]

class MajorViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset = Major.objects.all()
    serializer_class = serializers.MajorSerializer
    def get_permissions(self):
        return [AllowAny()]


class TagViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset = Tag.objects.all()
    serializer_class = serializers.TagSerializer
    def get_permissions(self):
        return [AllowAny()]


class BorrowViewSet(viewsets.ViewSet, generics.ListAPIView):
    queryset = Borrow.objects.all()
    serializer_class = serializers.BorrowSerializer

    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Borrow.objects.none()
        return Borrow.objects.filter(user=self.request.user)

    @action(methods=['post'], url_path='return', detail=True)
    def return_borrow(self, request, pk):
        try:
            borrow = Borrow.objects.get(pk=pk, user=self.request.user)
        except Borrow.DoesNotExist:
            return Response({'error': 'Borrow not found'}, status=status.HTTP_404_NOT_FOUND)

        borrow.is_active = False
        borrow.save()

        material = borrow.material
        material.is_borrowed = False
        material.save()

        return Response({'message': 'Returned successfully'}, status=status.HTTP_200_OK)

class LearningMaterialViewSet(viewsets.ViewSet, generics.UpdateAPIView, generics.DestroyAPIView,generics.CreateAPIView, generics.ListAPIView):
    pagination_class = paginators.LearningMaterialPaginator
    parser_classes = [parsers.MultiPartParser,]
    queryset = LearningMaterial.objects.all()
    serializer_class = serializers.LearningMaterialSerializer

    def create(self, request, *args, **kwargs):
        data=request.data
        thumbnail_file = request.FILES.get('thumbnail')
        if thumbnail_file:
            upload_result = cloudinary.uploader.upload(thumbnail_file)
            data['thumbnail'] = upload_result['secure_url']

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        lm = serializer.create(serializer.validated_data)

        files = request.FILES.getlist('file_uploads')
        for file_data in files:
            File.objects.create(learning_material=lm, data=file_data, name=file_data.name)

        response_serializer = self.get_serializer(lm)
        headers = self.get_success_headers(response_serializer.data)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)


    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        data = request.data

        thumbnail_file = request.FILES.get('thumbnail')
        if thumbnail_file:
            upload_result = cloudinary.uploader.upload(thumbnail_file)
            data['thumbnail'] = upload_result['secure_url']

        serializer = self.get_serializer(instance, data=data, partial=partial)
        serializer.is_valid(raise_exception=True)
        material = serializer.save()

        files = request.FILES.getlist('file_uploads')
        for file_data in files:
            print(file_data.name)
            File.objects.create(learning_material=material, data=file_data, name=file_data.name)
        response_serializer = self.get_serializer(material)
        return Response(response_serializer.data)


    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'detail']:
            return [permissions.AllowAny()]
        elif self.action in ['payment', 'borrow', 'rate', 'comments']:
            return [IsAuthenticated()]
        elif self.action in ['create', 'update', 'destroy']:
            return [IsLibrarianUser()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        query = self.queryset
        q = self.request.query_params.get('q')
        if q:
            query = query.filter(title__icontains=q)

        lm_id = self.request.query_params.get('id')
        if lm_id:
            query = query.filter(id=lm_id)

        major = self.request.query_params.get('major')
        if major:
            query = query.filter(major__name__icontains=major)

        author = self.request.query_params.get('author')
        if author:
            query = query.filter(author__icontains=author)

        publish_year = self.request.query_params.get('publish_year')
        if publish_year:
            query = query.filter(publish_year=publish_year)

        tag = self.request.query_params.get('tag')
        if tag:
            query = query.filter(subject__name__icontains=tag)

        ordering = self.request.query_params.get('ordering')
        if ordering:
            if ordering == "name_asc":
                query = query.order_by("title")
            elif ordering == "name_desc":
                query = query.order_by("-title")
            elif ordering == "year_asc":
                query = query.order_by("publish_year")
            elif ordering == "year_desc":
                query = query.order_by("-publish_year")
            elif ordering == "access_asc":
                query = query.annotate(last_access=Max("access__date_access")).order_by("last_access")
            elif ordering == "access_desc":
                query = LearningMaterial.objects.filter(
                    access__date_access__isnull=False
                ).order_by('-access__date_access')

        return query

    @action(methods=['get'], url_path='detail', detail=True)
    def get_detail(self, request, pk):
        lm= LearningMaterial.objects.get(pk=pk)
        if not isinstance(request.user, AnonymousUser):
            if not Access.objects.filter(user=request.user, material=lm).exists():
                Access.objects.create(user=request.user, material=lm, date_access=datetime.today().date())
        serializer = self.get_serializer(lm, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(methods=['post'], url_path='detail/payment', detail=True)
    def payment(self, request, pk):
        try:
            lm = LearningMaterial.objects.get(pk=pk, is_premium=True)
        except LearningMaterial.DoesNotExist:
            return Response({'error': 'Premium learning material not found'}, status=status.HTTP_404_NOT_FOUND)

        receipt = Receipt.objects.create(
            user=request.user,
            learning_material=lm,
            price=lm.price
        )

        return Response(serializers.ReceiptSerializer(receipt).data, status=status.HTTP_201_CREATED)

    @action(methods=['post'], url_path='borrow', detail=True)
    def borrow(self, request, pk):
        try:
            lm = LearningMaterial.objects.get(pk=pk, genre=1) 
        except LearningMaterial.DoesNotExist:
            return Response({'error': 'Physical learning material not found'}, status=status.HTTP_404_NOT_FOUND)

        if Borrow.objects.filter(user=request.user, material=lm).exists():
            return Response({'error': 'You have already borrowed this material'}, status=status.HTTP_400_BAD_REQUEST)

        from datetime import timedelta
        return_date = datetime.today().date() + timedelta(days=14)
        borrow = Borrow.objects.create(user=request.user, material=lm, date_return=return_date)

        return Response({
            'message': 'Borrowed successfully',
            'return_date': return_date,
            'borrow_id': borrow.id
        }, status=status.HTTP_201_CREATED)

    @action(methods=['get'], url_path='compare/(?P<other_id>[^/.]+)', detail=True)
    def compare(self, request, pk=None, other_id=None):
        queryset = self.get_queryset() 

        try:
            lm1 = queryset.get(pk=pk)
            lm2 = queryset.get(pk=other_id)
        except LearningMaterial.DoesNotExist:
            return Response(
                {'error': 'Learning material not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        lms = [lm1, lm2]

        data = []
        all_tags = set()
        all_majors = set()
        years = []
        ratings = []

        for lm in lms:
            tags = [t.name for t in lm.subject.all()]
            major_name = lm.major.name if lm.major else None
            avg_rating = lm.avg_rating

            data.append({
                'id': lm.id,
                'title': lm.title,
                'major': major_name,
                'tags': tags,
                'publish_year': lm.publish_year,
                'avg_rating': avg_rating
            })

            all_tags.update(tags)
            if major_name:
                all_majors.add(major_name)
            years.append(lm.publish_year)
            ratings.append(avg_rating)

        shared_tags = [
            tag for tag in all_tags
            if sum(tag in d['tags'] for d in data) > 1
        ]

        shared_majors = [
            major for major in all_majors
            if sum(d['major'] == major for d in data) > 1
        ]

        comparison = {
            'materials': data,
            'shared_tags': shared_tags,
            'shared_majors': shared_majors,
            'publish_year_range': {
                'min': min(years),
                'max': max(years)
            } if years else None,
            'rating_range': {
                'min': min(ratings),
                'max': max(ratings)
            } if ratings else None
        }

        return Response(comparison, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False, url_path='stats')
    def stats(self, request):
        if getattr(request.user, 'role', None) != USER_ROLE.Librarian.value:
            return Response({'error': 'Only librarians can view statistics.'}, status=status.HTTP_403_FORBIDDEN)

        period = request.query_params.get('period', 'month')
        material_id = request.query_params.get('material')
        start = request.query_params.get('start')
        end = request.query_params.get('end')
        try:
            top_n = int(request.query_params.get('top', 10))
        except Exception:
            top_n = 10

        def get_stats_for_metric(records, date_field, material_attr):
            if material_id:
                records = records.filter(**{f"{material_attr}__id": material_id})

            from datetime import datetime as _dt
            if start:
                try:
                    start_date = _dt.strptime(start, '%Y-%m-%d').date()
                    records = records.filter(**{f"{date_field}__gte": start_date})
                except Exception:
                    return None, None
            if end:
                try:
                    end_date = _dt.strptime(end, '%Y-%m-%d').date()
                    records = records.filter(**{f"{date_field}__lte": end_date})
                except Exception:
                    return None, None

            counts_map = {}
            material_counts = {}
            for obj in records:
                dt = getattr(obj, date_field, None)
                if hasattr(dt, 'date'):
                    try:
                        dt = dt.date()
                    except Exception:
                        pass
                if not dt:
                    continue

                if period == 'month':
                    key = f"{dt.year}-{dt.month:02d}"
                elif period == 'quarter':
                    quarter = ((dt.month - 1) // 3) + 1
                    key = f"{dt.year}-Q{quarter}"
                elif period == 'year':
                    key = f"{dt.year}"
                else:
                    return None, None

                counts_map[key] = counts_map.get(key, 0) + 1

                mat = getattr(obj, material_attr, None)
                if mat:
                    mid = mat.id
                    material_counts[mid] = material_counts.get(mid, 0) + 1

            def _sort_key(k):
                if '-Q' in k:
                    year, q = k.split('-Q')
                    return (int(year), int(q))
                if '-' in k:
                    year, part = k.split('-')
                    return (int(year), int(part))
                return (int(k), 0)

            counts = [{'period': k, 'count': counts_map[k]} for k in sorted(counts_map.keys(), key=_sort_key)]

            top_items = sorted(material_counts.items(), key=lambda x: x[1], reverse=True)[:top_n]
            material_ids = [mid for mid, _ in top_items]
            materials = {m.id: m.title for m in LearningMaterial.objects.filter(id__in=material_ids)}
            top_materials = [{'id': mid, 'title': materials.get(mid), 'count': cnt} for mid, cnt in top_items]

            return counts, top_materials

        access_records = Access.objects.all()
        access_counts, access_top = get_stats_for_metric(access_records, 'date_access', 'material')

        borrow_records = Borrow.objects.all()
        borrow_counts, borrow_top = get_stats_for_metric(borrow_records, 'created_date', 'material')

        if access_counts is None or borrow_counts is None:
            return Response({'error': 'Invalid parameters.'}, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'period': period,
            'access': {'counts': access_counts, 'top_materials': access_top},
            'borrow': {'counts': borrow_counts, 'top_materials': borrow_top}
        }, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False, url_path='admin-stats')
    def admin_stats(self, request):
        if getattr(request.user, 'role', None) != USER_ROLE.Admin.value:
            return Response({'error': 'Only admins can view admin statistics.'}, status=status.HTTP_403_FORBIDDEN)

        start = request.query_params.get('start')
        end = request.query_params.get('end')

        from datetime import datetime as _dt
        receipt_qs = Receipt.objects.all()
        access_qs = Access.objects.all()
        borrow_qs = Borrow.objects.all()

        if start:
            try:
                sdate = _dt.strptime(start, '%Y-%m-%d').date()
                receipt_qs = receipt_qs.filter(created_date__gte=sdate)
                access_qs = access_qs.filter(date_access__gte=sdate)
                borrow_qs = borrow_qs.filter(created_date__gte=sdate)
            except Exception:
                return Response({'error': 'Invalid start date format (use YYYY-MM-DD).'}, status=status.HTTP_400_BAD_REQUEST)
        if end:
            try:
                edate = _dt.strptime(end, '%Y-%m-%d').date()
                receipt_qs = receipt_qs.filter(created_date__lte=edate)
                access_qs = access_qs.filter(date_access__lte=edate)
                borrow_qs = borrow_qs.filter(created_date__lte=edate)
            except Exception:
                return Response({'error': 'Invalid end date format (use YYYY-MM-DD).'}, status=status.HTTP_400_BAD_REQUEST)

        total_materials = LearningMaterial.objects.all().count()

        by_genre_qs = LearningMaterial.objects.filter().values('genre').annotate(count=Count('id'))
        by_genre = []
        for g in by_genre_qs:
            name = None
            try:
                name = GENRE(g['genre']).name
            except Exception:
                name = str(g['genre'])
            by_genre.append({'genre': name, 'count': g['count']})

        by_major_qs = LearningMaterial.objects.filter().values('major__id', 'major__name').annotate(count=Count('id'))
        by_major = [{'id': m['major__id'], 'name': m['major__name'], 'count': m['count']} for m in by_major_qs]

        access_by_major = (
            access_qs
            .values('material__major__id', 'material__major__name')
            .annotate(count=Count('id'))
        )

        access_map = {
            a['material__major__id']: a['count']
            for a in access_by_major
        }

        borrow_by_major = (
            borrow_qs
            .values('material__major__id', 'material__major__name')
            .annotate(count=Count('id'))
        )

        borrow_map = {
            b['material__major__id']: b['count']
            for b in borrow_by_major
        }

        usage_by_major = []

        majors = {
            m['major__id']: m['major__name']
            for m in by_major_qs
        }

        all_major_ids = set(access_map.keys()) | set(borrow_map.keys())

        for mid in all_major_ids:
            usage_by_major.append({
                'id': mid,
                'name': majors.get(mid),
                'access_count': access_map.get(mid, 0),
                'borrow_count': borrow_map.get(mid, 0),
            })

        total_revenue = receipt_qs.aggregate(total=Sum('price'))['total'] or 0
        revenue_by_major_qs = receipt_qs.values('learning_material__major__id', 'learning_material__major__name').annotate(total=Sum('price'))
        revenue_by_major = [{'id': r['learning_material__major__id'], 'name': r['learning_material__major__name'], 'revenue': r['total'] or 0} for r in revenue_by_major_qs]

        return Response({
            'total_materials': total_materials,
            'by_genre': by_genre,
            'by_major': by_major,
            'usage_by_major': usage_by_major,
            'revenue': {'total': total_revenue, 'by_major': revenue_by_major}
        }, status=status.HTTP_200_OK)

    @action(methods=['post'], url_path='rate', detail=True)
    def rate(self, request, pk):
        try:
            print(request.data)
            lm = LearningMaterial.objects.get(pk=pk)
        except LearningMaterial.DoesNotExist:
            return Response({'error': 'Learning material not found'}, status=status.HTTP_404_NOT_FOUND)

        if lm.is_premium:
            if not Receipt.objects.filter(user=request.user, learning_material=lm).exists():
                return Response({'error': 'You must pay for premium material to rate'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            if lm.genre == 1:
                if not Borrow.objects.filter(user=request.user, material=lm).exists():
                    return Response({'error': 'You must borrow this physical material to rate'}, status=status.HTTP_400_BAD_REQUEST)
            else:
                if not Access.objects.filter(user=request.user, material=lm).exists():
                    return Response({'error': 'You must access this material to rate'}, status=status.HTTP_400_BAD_REQUEST)

        rate_value = request.data.get('rate')
        comment = request.data.get('comment').strip()

        if not rate_value:
            return Response({'error': 'Rate is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            rating = Rating.objects.create(
                user=request.user,
                learning_material=lm,
                rate=int(rate_value),
                comment=comment
            )
            ratings = Rating.objects.filter(learning_material=lm)
            avg = ratings.aggregate(models.Avg('rate'))['rate__avg'] or 0
            lm.avg_rating = avg
            lm.save()
            return Response(serializers.RatingSerializer(rating).data, status=status.HTTP_201_CREATED)
        except IntegrityError:
            return Response({'error': 'You have already rated this learning material'}, status=status.HTTP_400_BAD_REQUEST)

    @action(methods=['get'], url_path='user-rating', detail=True)
    def get_user_rating(self, request, pk):
        if not request.user.is_authenticated:
            return Response(None, status=status.HTTP_200_OK)
        rating = Rating.objects.filter(user=request.user, learning_material_id=pk).first()
        if rating:
            serializer = serializers.RatingSerializer(rating, context={'request': request})
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(None, status=status.HTTP_200_OK)


    @action(methods=['post', 'get'], url_path='comments', detail=True)
    def add_comment(self, request, pk):
        try:
            lm = LearningMaterial.objects.get(pk=pk)
        except LearningMaterial.DoesNotExist:
            return Response({'error': 'Learning material not found'}, status=status.HTTP_404_NOT_FOUND)

        if (request.method.__eq__("GET")):
            comments = lm.comments.filter(parent=None).order_by("-created_date")
            serializer = serializers.CommentSerializer(comments, many=True, context={'request': request})
            return Response(serializer.data, status=status.HTTP_200_OK)

        if(request.method.__eq__("POST")):
            content = request.data.get('content')
            parent = request.data.get('parent')

            if not content:
                return Response({'error': 'Content is required'}, status=status.HTTP_400_BAD_REQUEST)
            parent_cmt=None
            if parent:
                try:
                    parent_cmt = Comment.objects.get(id=parent, learning_material=lm)
                except Comment.DoesNotExist:
                    return Response({'error': 'Parent comment not found'}, status=status.HTTP_404_NOT_FOUND)

            comment = Comment.objects.create(user=request.user, learning_material=lm, content=content, parent=parent_cmt)
            serializer = serializers.CommentSerializer(comment, context={'request': request})
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(methods=['put','delete'], url_path='comments/(?P<comment_id>[^/.]+)', detail=True, permission_classes=[IsAuthenticated])
    def update_comment(self, request, pk, comment_id):
        print(request.user)
        try:
            comment = Comment.objects.get(id=comment_id, learning_material_id=pk)
        except Comment.DoesNotExist:
            return Response({'error': 'Comment not found'}, status=status.HTTP_404_NOT_FOUND)
        if comment.user != request.user:
            return Response(
                {'error': 'You can only edit/delete your own comments'},
                status=status.HTTP_403_FORBIDDEN
            )
        if(request.method==('PUT')):
            if comment.user != request.user:
                return Response({'error': 'You can only edit your own comments'}, status=status.HTTP_403_FORBIDDEN)

            content = request.data.get('content')
            if not content:
                return Response({'error': 'Content is required'}, status=status.HTTP_400_BAD_REQUEST)

            comment.content = content
            comment.save()
            serializer = serializers.CommentSerializer(comment, context={'request': request})
            return Response(serializer.data, status=status.HTTP_200_OK)

        if (request.method==('DELETE')):
            if comment.user != request.user:
                return Response({'error': 'You can only delete your own comments'}, status=status.HTTP_403_FORBIDDEN)

            comment.delete()
            return Response({'message': 'Comment deleted'}, status=status.HTTP_200_OK)



class UserView(viewsets.ViewSet, generics.CreateAPIView):
    queryset = User.objects.all()

    serializer_class = serializers.UserSerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]
    pagination_class = paginators.LearningMaterialPaginator

    def get_permissions(self):
        if self.action in ['admin-list', 'activate']:
            return [IsAdminUser()]
        elif self.action in ['current-user'] and self.request.method.__eq__('PATCH'):
            return [permissions.IsAuthenticated()]
        else:
            return [permissions.AllowAny()]

    def create(self, request, *args, **kwargs):
        user = User.objects.filter(username=request.data.get('username'))
        if user:
            return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            data = request.data
            avt = request.FILES.get('avatar')
            if avt:
                upload_result = cloudinary.uploader.upload(avt)
                data['avatar'] = upload_result['secure_url']

            serializer = self.get_serializer(data=data)
            serializer.is_valid(raise_exception=True)
            user = serializer.create(serializer.validated_data)

            response_serializer = self.get_serializer(user)
            headers = self.get_success_headers(response_serializer.data)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    @action(methods=['get', 'patch'], url_path='current-user', detail=False)
    def get_current_user(self, request):
        u = request.user
        if request.method.__eq__('GET'):
            if isinstance(u, AnonymousUser):
                return Response(None, status=status.HTTP_200_OK)
        if request.method.__eq__('PATCH'):
            for k, v in request.data.items():
                if k in ['first_name', 'last_name', 'email', 'role']:
                    setattr(u, k, v)
            u.save()

        return Response(serializers.UserSerializer(u).data, status=status.HTTP_200_OK)

    @action(methods=['get'], detail=False, url_path='admin-list')
    def admin_list_users(self, request):
        queryset = User.objects.filter(role=2)

        username = request.query_params.get('username')
        if username:
            queryset = queryset.filter(username__icontains=username)

        name = request.query_params.get('name')
        if name:
            queryset = queryset.filter(
                models.Q(first_name__icontains=name) | models.Q(last_name__icontains=name)
            )

        user_id = request.query_params.get('id')
        if user_id:
            try:
                queryset = queryset.filter(id=int(user_id))
            except ValueError:
                return Response({'error': 'Invalid user ID.'}, status=status.HTTP_400_BAD_REQUEST)
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(queryset, request)
        serializer = serializers.UserSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    @action(methods=['patch'], detail=True, url_path='activate')
    def admin_toggle_active(self, request, pk):
        try:
            user = User.objects.get(pk=pk,)
            if user.role == USER_ROLE.Librarian.value:
                user.is_active = not user.is_active
                user.save()
                return Response(serializers.UserSerializer(user).data, status=status.HTTP_200_OK)
            else:
                return Response({'error': 'Only librarians can be activated.'}, status=status.HTTP_400_BAD_REQUEST)
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
