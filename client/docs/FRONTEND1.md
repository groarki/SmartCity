# SmartCity — Dokumentacja Frontend 1

**Rola:** Specjalista ds. komunikacji sieciowej i lokalnej bazy danych

**Projekt:** SmartCity — aplikacja mobilna do zarządzania parkingami

**Technologie:** React Native, Expo, TypeScript, WatermelonDB, SQLite, Axios, NetInfo, AsyncStorage

## 1. Cel i zakres prac

Moduł Frontend 1 odpowiada za obsługę połączenia sieciowego, komunikację z API, lokalne przechowywanie danych parkingowych oraz zarządzanie operacjami wykonywanymi w trybie offline.

Głównym celem jest umożliwienie użytkownikowi korzystania z wcześniej zapisanych informacji o parkingach bez dostępu do Internetu oraz przygotowanie mechanizmu synchronizacji danych po przywróceniu połączenia.

## 2. Zrealizowane funkcjonalności

### 2.1. Obsługa połączenia sieciowego

Zaimplementowano:

- Monitorowanie stanu sieci przy użyciu biblioteki NetInfo.
- Rozpoznawanie stanów `online`, `offline` i `unknown`.
- Sprawdzanie dostępności połączenia przed wykonaniem żądania GET.
- Klienta HTTP Axios z interceptorem odpowiedzi.
- Obsługę błędów sieciowych, przekroczenia czasu oczekiwania oraz błędów odpowiedzi serwera.

**Pliki:**
- `src/network/networkService.ts`
- `src/services/api/apiClient.ts`
- `src/services/api/networkAwareRequest.ts`

### 2.2. Lokalna baza danych

Zaimplementowano bazę danych WatermelonDB wykorzystującą adapter SQLite.

Tabela `parkings` zawiera następujące pola:

| Pole | Typ | Opis |
|---|---|---|
| `osm_id` | string | Identyfikator parkingu w OpenStreetMap |
| `latitude` | number | Szerokość geograficzna |
| `longitude` | number | Długość geograficzna |
| `name` | string | Nazwa parkingu |
| `type` | string | Typ parkingu |

**Pliki:**
- `src/database/database.ts`
- `src/database/schema.ts`
- `src/database/models/Parking.ts`

Dane zapisane w bazie są dostępne również po ponownym uruchomieniu aplikacji oraz bez połączenia z Internetem.

### 2.3. Import danych parkingowych

Przygotowano mechanizm importowania danych z lokalnego pliku JSON.

Mechanizm obejmuje walidację rekordów, pomijanie niepoprawnych danych, usuwanie duplikatów w danych wejściowych oraz sprawdzanie istniejących identyfikatorów `osm_id` przed zapisem.

Nowe rekordy są dodawane do WatermelonDB przy użyciu operacji wsadowych.

**Pliki:**
- `src/database/seed/loadParkingSeed.ts`
- `src/database/seed/prepareParkingSeed.ts`
- `src/database/seed/seedParkings.ts`

Aktualnie wykorzystywany jest przykładowy zbiór danych. Integracja z rzeczywistymi danymi parkingów w Warszawie zostanie wykonana po ich udostępnieniu przez zespół.

### 2.4. Wyszukiwanie pobliskich parkingów

Zaimplementowano wyszukiwanie parkingów na podstawie współrzędnych geograficznych oraz promienia wyszukiwania.

Do obliczania odległości wykorzystywany jest wzór Haversine'a. Wyniki są filtrowane według odległości i sortowane od najbliższego parkingu.

**Pliki:**
- `src/database/getNearbyParkings.ts`
- `src/database/parkingDistance.ts`

### 2.5. Kolejka żądań offline

Wykorzystano AsyncStorage do lokalnego przechowywania oczekujących operacji sieciowych.

Zaimplementowano:

- Dodawanie operacji `POST`, `PUT`, `PATCH` i `DELETE` do kolejki.
- Nadawanie indywidualnego identyfikatora każdemu żądaniu.
- Zachowywanie kolejki po ponownym uruchomieniu aplikacji.
- Odczytywanie i usuwanie operacji.
- Zliczanie nieudanych prób wykonania żądania.
- Sekwencyjny zapis zmian kolejki.

**Plik:** `src/services/api/offlineQueue.ts`

### 2.6. Synchronizacja danych

Przygotowano mechanizm przetwarzania kolejki żądań po przywróceniu połączenia sieciowego.

Zaimplementowano:

- Sprawdzanie dostępności sieci.
- Sekwencyjne wykonywanie oczekujących operacji.
- Zachowywanie żądań po nieudanej próbie.
- Zwiększanie licznika `retryCount`.
- Usuwanie żądań po pomyślnym wykonaniu.
- Zabezpieczenie przed jednoczesnym uruchomieniem dwóch procesów synchronizacji.
- Nasłuchiwanie zmian stanu połączenia.

**Plik:** `src/services/api/syncService.ts`

Mechanizm został przetestowany przy użyciu symulowanego serwera (*mock sender*). Integracja z rzeczywistym backendem pozostaje do wykonania.

Automatyczna synchronizacja jest obecnie uruchamiana przez aktywny komponent testowy. Synchronizacja w tle na poziomie systemu Android nie została zaimplementowana.

## 3. Uruchomienie projektu

Moduły zostały opracowane i przetestowane na emulatorze Android Pixel 7.

Ze względu na wykorzystanie natywnych modułów WatermelonDB wymagany jest development build aplikacji, a nie standardowe środowisko Expo Go.

W katalogu `client` należy wykonać:

```bash
npm ci
npx expo run:android
```

Projekt zawiera poprawkę `patch-package` dla WatermelonDB 0.28.0, umożliwiającą generowanie klasy Android `BuildConfig`.

Poprawka jest automatycznie stosowana za pomocą skryptu `postinstall` w `package.json`.

Do kompilacji aplikacji potrzebne są odpowiednio skonfigurowane środowisko Java, Android SDK oraz narzędzia do kompilacji natywnej, w tym CMake.

## 4. Przeprowadzone testy

Testy wykonano na emulatorze Android Pixel 7.

| Test | Wynik |
|---|---|
| Dodawanie rekordów do WatermelonDB | Pozytywny |
| Odczyt danych z bazy lokalnej | Pozytywny |
| Zachowanie danych po ponownym uruchomieniu | Pozytywny |
| Odczyt danych bez Internetu | Pozytywny |
| Pomijanie istniejących rekordów | Pozytywny |
| Wyszukiwanie parkingów w promieniu 1 km | Pozytywny |
| Wyszukiwanie parkingów w promieniu 5 km | Pozytywny |
| Import JSON — pomijanie istniejących rekordów | Pozytywny |
| Dodawanie i odczyt kolejki offline | Pozytywny |
| Zachowanie kolejki po ponownym uruchomieniu | Pozytywny |
| Aktualizacja licznika prób | Pozytywny |
| Usuwanie elementów kolejki | Pozytywny |
| Symulacja błędu synchronizacji | Pozytywny |
| Symulacja udanej synchronizacji | Pozytywny |
| Synchronizacja po przywróceniu połączenia | Pozytywny — symulacja |

Przeprowadzono również kontrolę kodu za pomocą TypeScript oraz ESLint. Obie zakończyły się bez błędów i ostrzeżeń.

Testy te potwierdzają działanie obecnego prototypu, ale nie zastępują testów integracyjnych z rzeczywistym API.

## 5. Zadania wymagające integracji z zespołem

Do wykonania pozostały:

1. Podłączenie rzeczywistych danych parkingowych Warszawy i potwierdzenie struktury JSON.
2. Konfiguracja klienta Axios do komunikacji z backendem.
3. Uzgodnienie endpointów API, metod HTTP oraz formatów odpowiedzi.
4. Integracja lokalnej bazy danych i wyszukiwania parkingów z interfejsem oraz mapą.
5. Integracja synchronizacji z rzeczywistym API i zabezpieczenie przed wielokrotnym wykonaniem tej samej operacji.
6. Uzgodnienie ostatecznego identyfikatora aplikacji Android i konfiguracji współdzielonego projektu.

## 6. Aktualny status

Niezależne moduły Frontend 1 zostały zaimplementowane i przetestowane przy użyciu przykładowych danych oraz symulowanych odpowiedzi serwera.

Pozostałe prace obejmują integrację z pozostałymi modułami projektu, dostosowanie do rzeczywistych danych parkingowych i końcowe testy integracyjne.