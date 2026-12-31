<!-- generated-by: gsd-doc-writer -->
# Jak sprawdzić kopię kalendarza

## Co zawiera plik

Funkcja `Actions.exportData` w [script.js](../script.js) pobiera plik `calendar-backup-RRRR-MM-DD.json`. Data w nazwie pochodzi z czasu UTC. Wewnątrz znajdują się `exportDate`, `version` o wartości `"1.0"` oraz `events`. Klucze w `events` odpowiadają lokalnym datom w formacie `RRRR-MM-DD`. Każdej dacie przypisana jest lista wpisów z polami `id`, `title`, `description`, `category` i `createdAt`.

Język, motyw, widok i kolory pozostają w oddzielnych kluczach pamięci przeglądarki. Eksport pomija te ustawienia.

## Próba odtworzenia

1. W osobnym profilu przeglądarki dodaj dwa wydarzenia w różnych kategoriach w jednym dniu. Dodaj trzeci wpis na pierwszy dzień kolejnego miesiąca.
2. Wyeksportuj dane i sprawdź, czy plik zawiera dwie daty i łącznie trzy wpisy.
3. Dodaj czwarty wpis, zmień motyw i zaimportuj przygotowany plik. Korzystaj wyłącznie z własnej, sprawdzonej kopii. Import odczytuje `data.events || data` bez walidacji struktury.
4. Odśwież stronę. Sprawdź, czy zostały trzy pierwotne wydarzenia, a wybrany motyw się zachował. Porównaj tytuły i kategorie w obu widokach.
