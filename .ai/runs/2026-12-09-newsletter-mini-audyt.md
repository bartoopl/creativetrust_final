# Newsletter e-commerce z darmowym mini-audytem sklepu

Gałąź: `feat/newsletter-mini-audyt`

## Cel

Dodać na stronie zapis do newslettera e-commerce (nowości, gospodarka, rynek e-commerce) z zachętą: za zapis wysyłamy darmowy mini-audyt sklepu — 3 konkretne, widoczne problemy z rekomendacją, co poprawić.

## Zakres

- `src/lib/newsletter.ts`: czysta walidacja zapisu (e-mail, adres sklepu, zgoda) i treści maili, bez zależności od Next/Payload — testowalna w `node --test`.
- `src/app/api/newsletter/route.ts`: endpoint zapisu — antyspam jak w `/api/contact`, walidacja, zapis subskrybenta w Payload (upsert po e-mailu), mail do zespołu z adresem sklepu do audytu, mail potwierdzający do subskrybenta.
- Kolekcja Payload `newsletter-subscribers` (tylko dla zalogowanych redaktorów) + ręczna migracja SQL — lista do eksportu i status mini-audytu (nowy / w trakcie / wysłany) w panelu.
- `src/components/home/HomeNewsletter.tsx`: sekcja na stronie głównej (PL i EN), formularz kliencki, zdarzenie GA4 `generate_lead` z `lead_source: newsletter`.
- Testy: walidacja, treści maili, obecność sekcji i kolekcji/migracji.

## Non-goals

- Integracja z zewnętrzną platformą mailingową (SALESmanago, Mailchimp itp.) i wysyłka samego newslettera — lista trafia do CMS, eksport/integracja to osobny krok.
- Double opt-in z linkiem potwierdzającym (wymaga tokenów i strony potwierdzenia) — zgoda zbierana checkboxem, z datą w CMS.
- Zmiany w polityce prywatności (treść prawna należy do właściciela — zaznaczone w PR).
- Sekcja na innych podstronach niż strona główna.

## Plan

### Phase 1: Logika i API

- 1.1 Walidacja zapisu i treści maili (`src/lib/newsletter.ts`) z testami.
- 1.2 Kolekcja Payload `newsletter-subscribers` i migracja.
- 1.3 Endpoint `/api/newsletter`.

### Phase 2: Sekcja na stronie

- 2.1 Komponent `HomeNewsletter` z copy PL/EN i formularzem.
- 2.2 Wpięcie sekcji w stronę główną i analityka.

### Phase 3: Bramka

- 3.1 typecheck, testy, lint, check:design, build.

## Ryzyka

- Migracja pisana ręcznie (brak lokalnej bazy w tym przebiegu) — wzorowana na `20261112_205715_mcp_api_keys`; uruchamia się przy starcie serwera (`prodMigrations`).
- Gdy baza jest niedostępna, endpoint i tak wysyła mail do zespołu, żeby zapis nie zginął.

## Progress

PR: #71

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Logika i API

- [x] 1.1 Walidacja zapisu i treści maili (`src/lib/newsletter.ts`) z testami — 5200069
- [x] 1.2 Kolekcja Payload `newsletter-subscribers` i migracja — b714db5
- [x] 1.3 Endpoint `/api/newsletter` — 2f46f6b

### Phase 2: Sekcja na stronie

- [x] 2.1 Komponent `HomeNewsletter` z copy PL/EN i formularzem — 69f651d
- [x] 2.2 Wpięcie sekcji w stronę główną i analityka — 02af7ee

### Phase 3: Bramka

- [x] 3.1 typecheck, testy, lint, check:design, build — 3e42442
