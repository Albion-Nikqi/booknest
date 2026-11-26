from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from library.models import Author, Book, Genre, Loan

User = get_user_model()


class Command(BaseCommand):
    help = "Mbush databasen me te dhena testuese per BookNest"

    def handle(self, *args, **kwargs):
        self.stdout.write("Duke shtuar te dhena testuese...")

        # Pastrojme të dhenat e meparshme të aplikacionit per nje gjendje te paster testimi
        Loan.objects.all().delete()
        Book.objects.all().delete()
        Genre.objects.all().delete()
        Author.objects.all().delete()

        # 1. Perdoruesit: 1 bibliotekar (is_staff=True) dhe 3 anetar (is_staff=False)
        librarian, created = User.objects.get_or_create(
            username="librarian",
            defaults={
                "email": "librarian@booknest.local",
                "is_staff": True,
            },
        )
        if created or not librarian.has_usable_password():
            librarian.set_password("Librarian123!")
            librarian.is_staff = True
            librarian.save()

        members_data = [
            ("member1", "member1@booknest.local", "Member123!"),
            ("member2", "member2@booknest.local", "Member123!"),
            ("member3", "member3@booknest.local", "Member123!"),
        ]
        for username, email, password in members_data:
            user, u_created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": email,
                    "is_staff": False,
                },
            )
            if u_created or not user.has_usable_password():
                user.set_password(password)
                user.is_staff = False
                user.save()

        # 2. Zhanret (4 zhanre)
        fantasy = Genre.objects.create(name="Fantasy", slug="fantasy")
        mystery = Genre.objects.create(name="Mystery", slug="mystery")
        classic = Genre.objects.create(name="Classic", slug="classic")
        sci_fi = Genre.objects.create(name="Science Fiction", slug="science-fiction")

        # 3. Autoret (5 autore)
        tolkien = Author.objects.create(
            first_name="J.R.R.",
            last_name="Tolkien",
            birth_year=1892,
            bio="Autor i njohur i Lord of the Rings dhe The Hobbit.",
        )
        agatha = Author.objects.create(
            first_name="Agatha",
            last_name="Christie",
            birth_year=1890,
            bio="Mbreteresha e romaneve misterioze dhe detektive.",
        )
        orwell = Author.objects.create(
            first_name="George",
            last_name="Orwell",
            birth_year=1903,
            bio="Shkrimtar dhe gazetar anglez, i njohur per veprat distopike.",
        )
        asimov = Author.objects.create(
            first_name="Isaac",
            last_name="Asimov",
            birth_year=1920,
            bio="Autor i njohur i fantashkences dhe robotikes.",
        )
        dostoevsky = Author.objects.create(
            first_name="Fyodor",
            last_name="Dostoevsky",
            birth_year=1821,
            bio="Shkrimtar klasik rus me romane te thella psikologjike.",
        )

        # 4. Librat (20 libra me ISBN 13-shifror unik)
        books_data = [
            ("The Hobbit", "9780261102217", tolkien, 1937, "Nje udhetim fantastik i Bilbo Baggins.", 5, [fantasy]),
            ("And Then There Were None", "9780007136830", agatha, 1939, "Dhjete te huaj ftohen ne nje ishull te izoluar.", 4, [mystery]),
            ("1984", "9780451524935", orwell, 1949, "Roman distopik rreth mbikeqyrjes totale.", 3, [classic, sci_fi]),
            ("Animal Farm", "9780451526342", orwell, 1945, "Alegori politike mbi pushtetin dhe barazine.", 4, [classic]),
            ("The Fellowship of the Ring", "9780261102354", tolkien, 1954, "Pjesa e pare e trilogjise Lord of the Rings.", 4, [fantasy]),
            ("The Two Towers", "9780261102361", tolkien, 1954, "Pjesa e dyte e trilogjise Lord of the Rings.", 3, [fantasy]),
            ("The Return of the King", "9780261102378", tolkien, 1955, "Pjesa e trete dhe permbyllese e Lord of the Rings.", 3, [fantasy]),
            ("Murder on the Orient Express", "9780062693662", agatha, 1934, "Hercule Poirot heton nje vrasje ne tren.", 4, [mystery]),
            ("Death on the Nile", "9780062073556", agatha, 1937, "Mister ne lundrimin pergjate lumit Nil.", 3, [mystery]),
            ("The Murder of Roger Ackroyd", "9780062073563", agatha, 1926, "Nje nga romanet me te njohur te Poirot.", 2, [mystery]),
            ("Foundation", "9780553293357", asimov, 1951, "Fillimi i epopesë se perandorise galaktike.", 4, [sci_fi]),
            ("Foundation and Empire", "9780553293364", asimov, 1952, "Vazhdimi i serise Foundation.", 3, [sci_fi]),
            ("Second Foundation", "9780553293371", asimov, 1953, "Misteri i Fondacionit te Dyte.", 3, [sci_fi]),
            ("I, Robot", "9780553382563", asimov, 1950, "Tregime rreth ligjeve te robotikes.", 5, [sci_fi]),
            ("The Caves of Steel", "9780553293401", asimov, 1954, "Mister detektiv ne nje qytet te mbyllur.", 2, [sci_fi, mystery]),
            ("Crime and Punishment", "9780140449136", dostoevsky, 1866, "Konflikti moral dhe psikologjik i Raskolnikovit.", 4, [classic]),
            ("The Brothers Karamazov", "9780374528379", dostoevsky, 1880, "Roman klasik mbi familjen, besimin dhe fajin.", 3, [classic]),
            ("Notes from Underground", "9780140445022", dostoevsky, 1864, "Monolog i thelle mbi lirinë dhe shoqerine.", 3, [classic]),
            ("The Idiot", "9780140447927", dostoevsky, 1869, "Historia e princ Myshkin ne Shën Petersburg.", 2, [classic]),
            ("Homage to Catalonia", "9780156421171", orwell, 1938, "Dëshmi personale dhe raportim historik.", 2, [classic]),
        ]

        for title, isbn, author, year, desc, total_copies, genres in books_data:
            book = Book.objects.create(
                title=title,
                isbn=isbn,
                author=author,
                published_year=year,
                description=desc,
                total_copies=total_copies,
            )
            book.genres.set(genres)

        self.stdout.write(
            self.style.SUCCESS(
                "U shtuan 4 perdorues (1 librarian, 3 members), 4 zhanre, 5 autore dhe 20 libra me sukses!"
            )
        )