"use client"; // granice błędów muszą być komponentami klienckimi

// Granica błędu dla JEDNEJ sekcji (Next 16: catchError z next/error).
// error.tsx działa tak samo, ale dla całej strony – tu błąd zastąpi tylko jeden fragment.
import { catchError, type ErrorInfo } from "next/error";

function BladSekcji({ tytul }: { tytul: string }, { error, retry }: ErrorInfo) {
    // W produkcji treść błędów z serwera jest ukryta (bezpieczeństwo – mogłaby zdradzić np. hasło do bazy),
    // dlatego użytkownikowi pokazujemy własny komunikat, a szczegóły tylko podczas programowania
    const szczegoly = error instanceof Error ? error.message : String(error);

    return (
        <section className="border border-red-400 bg-red-50 rounded p-3 mt-4">
            <h2 className="font-bold">{tytul}</h2>
            <p>Nie udało się wczytać danych.</p>
            {process.env.NODE_ENV !== "production" && <p className="text-sm text-gray-600">Szczegóły: {szczegoly}</p>}
            {/* retry() ponownie pobiera dane z serwera i renderuje sekcję jeszcze raz */}
            <button className="border border-gray-400 rounded px-2 py-1 mt-2" onClick={() => retry()}>
                Spróbuj ponownie
            </button>
        </section>
    );
}

export default catchError(BladSekcji);
