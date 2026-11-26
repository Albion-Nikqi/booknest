from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.views import APIView
from django.contrib.auth.models import User
from django.utils import timezone
from django.db.models import Count, Q
from .models import Author, Genre, Book, Loan
from .serializers import (
    AuthorSerializer,
    GenreSerializer,
    BookSerializer,
    LoanSerializer,
    RegisterSerializer,
)
from .permissions import IsLibrarianOrReadOnly, IsLibrarian
from django.core.exceptions import ValidationError as DjangoValidationError


class AuthorViewSet(viewsets.ModelViewSet):
    queryset = Author.objects.all()
    serializer_class = AuthorSerializer
    permission_classes = [IsLibrarianOrReadOnly]


class GenreViewSet(viewsets.ModelViewSet):
    queryset = Genre.objects.all()
    serializer_class = GenreSerializer
    permission_classes = [IsLibrarianOrReadOnly]


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsLibrarianOrReadOnly]

    def get_queryset(self):
        qs = Book.objects.all()

        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(isbn__icontains=search)
                | Q(author__first_name__icontains=search)
                | Q(author__last_name__icontains=search)
                | Q(genres__name__icontains=search)
                | Q(published_year__icontains=search)
            )

        genre = self.request.query_params.get('genre')
        if genre:
            qs = qs.filter(genres__id=genre)

        author = self.request.query_params.get('author')
        if author:
            qs = qs.filter(author_id=author)

        available = self.request.query_params.get('available')
        if available and available.lower() == 'true':
            qs = qs.filter(available_copies__gt=0)

        return qs.distinct()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            self.perform_destroy(instance)
        except DjangoValidationError as exc:
            msg = exc.messages[0] if getattr(exc, 'messages', None) else str(exc)
            return Response({'error': msg}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_204_NO_CONTENT)


class LoanViewSet(viewsets.ModelViewSet):
    queryset = Loan.objects.all()
    serializer_class = LoanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        today = timezone.now().date()

        if self.action in ['return_book', 'return_loan']:
            return Loan.objects.all()

        if user.is_staff:
            qs = Loan.objects.all()
            member_id = self.request.query_params.get('member')
            if member_id:
                qs = qs.filter(member_id=member_id)
        else:
            qs = Loan.objects.filter(member=user)

        status_param = self.request.query_params.get('status')
        if status_param == 'active':
            qs = qs.filter(returned_at__isnull=True)
        elif status_param == 'returned':
            qs = qs.filter(returned_at__isnull=False)
        elif status_param == 'overdue':
            qs = qs.filter(returned_at__isnull=True, due_date__lt=today)

        return qs

    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):
        loan = self.get_object()
        user = request.user

        if loan.returned_at is not None or loan.status == 'returned':
            return Response(
                {'error': 'Ky huazim eshte kryer tashme'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.is_staff and loan.member != user:
            return Response(
                {'error': 'Nuk keni te drejte te ktheni huazimet e nje personi tjeter'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Perditesimi i statusit te huazimit dhe kthimi i kopjes ne stok
        loan.returned_at = timezone.now()
        loan.status = 'returned'
        loan.save()

        book = loan.book
        book.available_copies += 1
        book.save()

        return Response({'message': 'Libri u kthye me sukses'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='return')
    def return_loan(self, request, pk=None):
        return self.return_book(request, pk=pk)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class CurrentUserView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        role = 'librarian' if user.is_staff else 'member'
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': role
        })


class StatsView(APIView):
    permission_classes = [IsLibrarian]

    def get(self, request):
        today = timezone.now().date()

        total_books = Book.objects.count()
        total_members = User.objects.filter(is_staff=False).count()
        active_loans = Loan.objects.filter(returned_at__isnull=True).count()
        overdue_loans = Loan.objects.filter(returned_at__isnull=True, due_date__lt=today).count()

        top_books = Book.objects.annotate(loan_count=Count('loans')).order_by('-loan_count')[:5]
        top_books_data = [
            {
                'id': book.id,
                'title': book.title,
                'isbn': book.isbn,
                'total_loans': book.loan_count
            }
            for book in top_books
        ]

        return Response(
            {
                'total_books': total_books,
                'total_members': total_members,
                'active_loans': active_loans,
                'overdue_loans': overdue_loans,
                'top_books': top_books_data
            },
            status=status.HTTP_200_OK
        )