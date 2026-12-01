# BookNest

Aplikacion uebi full-stack per menaxhimin e bibliotekes, i ndertuar me **Django REST Framework**, **React** dhe **MySQL**. Sistemi mundeson shfletimin e katalogut, huazimin dhe kthimin e librave per anetaret, si dhe panelin e bibliotekarit per menaxhimin e librave, autoreve dhe zhanreve.

## Teknologjite e Perdorura

- **Backend:** Python, Django, Django REST Framework, MySQL
- **Frontend:** React, Vite, Axios
- **Databaza:** MySQL

## Parakushtet

- Python 3.10+
- Node.js 18+ dhe npm
- Serveri MySQL aktiv ne kompjuterin lokal

## Udhezimet e Nisjes

### 1. Databaza dhe Variablat e Mjedisit

1. Krijo nje databaze te re ne MySQL per projektin (per shembull, `booknest_db`).
2. Brenda folderit `backend/`, kopjo skedarin `.env.example` ne `.env` dhe ploteso te dhenat e tua lokale te MySQL-it dhe cilesimet e Django-s:

```bash
cd backend
cp .env.example .env
```

### 2. Konfigurimi i Backend-it
Krijo dhe aktivizo mjedisin virtual, pastaj instalo pakot e nevojshme

```bash
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\activate

# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

- Ekzekuto migracionet dhe mbush te dhenat fillestare testuese

```bash
python manage.py migrate
python manage.py seed_data
```

- Xhiro testet e backend-it:

```bash
python manage.py test
```

- Ndez serverin e zhvillimit te Django-s:

```bash
python manage.py runserver
```

### 3. Konfigurimi i Frontend-it
- Hap nje terminal te ri ne folderin frontend/, instalo pakot dhe ndez serverin

```bash
cd frontend
npm install
npm run dev
```

## Llogarite Testuese
- Krijohen automatikisht nga komanda python manage.py seed_data

- Bibliotekar: librarian / Librarian123!

Anetare: member1 / Member123!, member2 / Member123!, member3 / Member123!

## Shenime Kryesore mbi Dizajnin dhe Rregullat
- Rregullat e biznesit ne backend: Kufizimi i huazimeve aktive, bllokimi per huazime te vonuara, parandalimi i huazimit te dyfishte aktiv te te njejtit liber, caktimi automatik i afatit 14-ditor dhe mbrojtja nga fshirja e librave me huazime aktive zbatohen ne backend per te garantuar saktesi dhe siguri te te dhenave.

- Pamje sipas rolit: Anetaret shfletojne katalogun, menaxhojne huazimet dhe kthejne librat, ndersa bibliotekaret kane qasje ne statistika dhe ne veprimet CRUD (shtim, editim, fshirje) per libra, autore dhe zhanre.

- Mbushje e qendrueshme e te dhenave (seed_data): Komanda rikthen gjendjen e te dhenave shembull per katalogun dhe huazimet, duke siguruar perdoruesit, zhanret, autoret dhe librat baze per testim dhe prezantim.

- **Cfare ka mbetur pa u bere (pjeset bonus):** Nuk jane perfshire Docker Compose, dokumentimi automatik i API-se (Swagger/ReDoc), ngarkimi i kopertinave te librave, radha e rezervimit dhe testet e frontend-it.

- **Cfare do te permiresoja me me shume kohe:** Do te shtoja `select_for_update()` brenda `transaction.atomic()` per te shmangur problemet kur dy anetare huazojne kopjen e fundit ne te njejten kohe, si dhe do te shtoja teste automatike per React-in dhe indeksim te avancuar ne databaze.