<!-- generated-by: gsd-doc-writer -->
# Kalendarz

Kalendarz działa w przeglądarce i pozwala zapisywać wydarzenia, przełączać widoki miesiąca i tygodnia oraz sprawdzać polskie święta.

## Pierwsze wydarzenie

1. Otwórz [index.html](index.html) w przeglądarce z włączonym JavaScriptem i dostępem do pamięci lokalnej. Nie trzeba instalować pakietów.
2. Wybierz dzień bieżącego miesiąca, wpisz tytuł, wybierz kategorię i naciśnij **Zapisz**. Okno dnia otworzy się ponownie z listą wydarzeń.
3. Odśwież stronę w tej samej przeglądarce i ponownie wybierz dzień. Wpis powinien pozostać na liście.

Dane są przechowywane w `localStorage`. Przy otwieraniu pliku bezpośrednio z dysku obsługa pamięci zależy od przeglądarki. Przed przeniesieniem strony lub zmianą profilu wyeksportuj wydarzenia. **Import zastępuje obecną listę wydarzeń.** Zobacz [kontrolę kopii zapasowej](docs/VERIFICATION.md).

## Gdzie wprowadzać zmiany

[script.js](script.js) obsługuje daty, zapisywanie i widoki. Definicje kategorii znajdziesz w [categories.js](categories.js), ich tłumaczenia w [lang.js](lang.js), a obliczenia świąt ruchomych w [holidays.js](holidays.js).
