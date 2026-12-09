// Zewnętrzne API – kursy walut Narodowego Banku Polskiego (darmowe, bez klucza)
// Dokumentacja: https://api.nbp.pl

export type Kurs = { currency: string; code: string; mid: number };
export type TabelaKursow = { no: string; effectiveDate: string; rates: Kurs[] };

export const ADRES_NBP = "https://api.nbp.pl/api/exchangerates/tables/A/?format=json";

export async function pobierzKursy(): Promise<TabelaKursow> {
    const res = await fetch(ADRES_NBP, {
        // Opcja Next.js: zapamiętaj odpowiedź na serwerze na 1 godzinę (NBP i tak publikuje kursy raz dziennie).
        // Inne możliwości: { cache: "no-store" } – pobieraj przy każdym wejściu na stronę,
        //                  { cache: "force-cache" } – pobierz raz i trzymaj w pamięci podręcznej
        next: { revalidate: 3600 },
    });

    // fetch NIE rzuca wyjątku przy 404 czy 500 – trzeba samemu sprawdzić res.ok (status 200–299)
    if (!res.ok) {
        throw new Error(`NBP odpowiedział błędem ${res.status}`);
    }

    // res.json() zamienia tekst odpowiedzi na obiekt JS.
    // NBP zwraca tablicę z jedną tabelą: [{ table, no, effectiveDate, rates: [...] }]
    const [tabela]: TabelaKursow[] = await res.json();
    return tabela;
}
