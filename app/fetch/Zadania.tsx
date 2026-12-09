"use client";

// fetch w PRZEGLĄDARCE – zapytania do /api/zadania widać w DevTools → zakładka Network
import { useEffect, useState } from "react";
// import type – importujemy tylko typ; kod serwera nie trafi do przeglądarki
import type { Zadanie } from "@/app/api/zadania/route";

export default function Zadania() {
    const [zadania, setZadania] = useState<Zadanie[]>([]);
    const [ladowanie, setLadowanie] = useState(true);
    const [blad, setBlad] = useState("");
    const [tytul, setTytul] = useState("");

    // GET – pobierz listę raz, zaraz po pierwszym wyświetleniu komponentu
    useEffect(() => {
        // AbortController pozwala przerwać zapytanie, gdy komponent zniknie, zanim przyjdzie odpowiedź
        const kontroler = new AbortController();

        async function pobierz() {
            try {
                const res = await fetch("/api/zadania", { signal: kontroler.signal });

                // Serwer odpowiedział, ale błędem (np. 500) – fetch NIE rzuca wtedy wyjątku!
                if (!res.ok) {
                    setBlad(`Błąd serwera: ${res.status}`);
                } else {
                    setZadania(await res.json());
                }
            } catch {
                // Tu trafiamy tylko, gdy w ogóle nie ma odpowiedzi (brak sieci, serwer wyłączony)…
                if (kontroler.signal.aborted) return; // …albo gdy sami przerwaliśmy zapytanie – to nie błąd
                setBlad("Brak połączenia z serwerem");
            }
            setLadowanie(false);
        }

        pobierz();

        // Sprzątanie: komponent znika → przerywamy niedokończone zapytanie
        return () => kontroler.abort();
    }, []);

    // POST – wyślij nowe zadanie na serwer
    async function dodaj(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault(); // bez tego przeglądarka przeładowałaby stronę
        setBlad("");

        try {
            const res = await fetch("/api/zadania", {
                method: "POST",
                headers: { "Content-Type": "application/json" }, // informujemy serwer, że w body jest JSON
                body: JSON.stringify({ tytul }), // obiekt JS → tekst JSON
            });
            const dane = await res.json();

            if (!res.ok) {
                setBlad(dane.blad); // np. 400 – serwer odrzucił pusty tytuł
                return;
            }

            // Serwer odsyła utworzone zadanie (z nadanym id) – dopisujemy je do listy
            setZadania((poprzednie) => [...poprzednie, dane]);
            setTytul("");
        } catch {
            setBlad("Brak połączenia z serwerem");
        }
    }

    return (
        <section className="border border-gray-300 rounded p-3 mt-4">
            <h2 className="font-bold">2. Lista zadań (fetch w przeglądarce, /api/zadania)</h2>

            <form onSubmit={dodaj} className="mt-2">
                {/* Celowo bez `required` – pusty tytuł odrzuci serwer (status 400) */}
                <input
                    value={tytul}
                    onChange={(e) => setTytul(e.target.value)}
                    placeholder="Nowe zadanie"
                    aria-label="Nowe zadanie"
                    className="border border-gray-300 rounded px-2 py-1"
                />
                <button type="submit" className="border border-gray-300 rounded px-2 py-1 ml-2">
                    Dodaj
                </button>
            </form>

            {blad && (
                <p role="alert" className="text-red-600 mt-2">
                    {blad}
                </p>
            )}

            {ladowanie ? (
                <p className="text-gray-500 mt-2">Ładowanie…</p>
            ) : (
                <ul className="list-disc pl-6 mt-2">
                    {zadania.map((z) => (
                        <li key={z.id}>{z.tytul}</li>
                    ))}
                </ul>
            )}
        </section>
    );
}
