// Nasze własne REST API – korzysta z niego komponent kliencki app/fetch/Zadania.tsx
//   GET  /api/zadania  → lista zadań
//   POST /api/zadania  → dodaje zadanie, body: { "tytul": "..." }

export type Zadanie = { id: number; tytul: string };

// Udawana baza danych – tablica w pamięci serwera (znika po restarcie `npm run dev`)
const zadania: Zadanie[] = [
    { id: 1, tytul: "Przeczytać dokumentację fetch" },
    { id: 2, tytul: "Odrobić zadanie domowe" },
];
let nastepneId = 3;

export async function GET() {
    // Sztuczne opóźnienie 0,5 s – żeby na stronie było widać napis „Ładowanie…”
    await new Promise((resolve) => setTimeout(resolve, 500));

    return Response.json(zadania);
}

export async function POST(request: Request) {
    // Niepoprawny JSON w body traktujemy jak pusty obiekt
    const dane = await request.json().catch(() => ({}));
    const tytul = String(dane.tytul ?? "").trim();

    if (!tytul) {
        // 400 Bad Request – klient wysłał złe dane
        return Response.json({ blad: "Tytuł zadania nie może być pusty" }, { status: 400 });
    }

    const nowe: Zadanie = { id: nastepneId++, tytul };
    zadania.push(nowe);

    // 201 Created – odsyłamy utworzone zadanie (razem z id nadanym przez serwer)
    return Response.json(nowe, { status: 201 });
}
