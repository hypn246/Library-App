from rest_framework.pagination import PageNumberPagination

class LearningMaterialPaginator(PageNumberPagination):
    page_size = 20
    page_query_param = 'page'

class CommentPaginator(PageNumberPagination):
    page_size = 4