/**
 * @jest-environment node
 */
// Środowisko "node", bo route handler używa Request/Response z Node.js (nie ma ich w jsdom)
import { GET, POST } from '../app/api/zadania/route';

// Wysyła do route handlera takie samo zapytanie, jakie robi przeglądarka w Zadania.tsx
function zapytaniePost(body: string) {
    return new Request('http://localhost/api/zadania', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
    });
}

// GET czeka 0,5 s – w testach przesuwamy zegar ręcznie, zamiast naprawdę czekać
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

async function pobierzListe() {
    const odpowiedz = GET();
    await jest.advanceTimersByTimeAsync(500);
    return odpowiedz;
}

describe('GET /api/zadania', () => {
    it('zwraca listę zadań jako JSON', async () => {
        const res = await pobierzListe();

        expect(res.status).toBe(200);
        expect(await res.json()).toEqual(
            expect.arrayContaining([{ id: 1, tytul: 'Przeczytać dokumentację fetch' }]),
        );
    });
});

describe('POST /api/zadania', () => {
    it('dodaje zadanie i odpowiada 201 z nadanym id', async () => {
        const res = await POST(zapytaniePost(JSON.stringify({ tytul: '  Nauczyć się fetch  ' })));
        const nowe = await res.json();

        expect(res.status).toBe(201);
        expect(nowe).toEqual({ id: expect.any(Number), tytul: 'Nauczyć się fetch' }); // spacje obcięte

        // Nowe zadanie jest widoczne w kolejnym GET
        expect(await (await pobierzListe()).json()).toContainEqual(nowe);
    });

    it.each([
        ['pusty tytuł', JSON.stringify({ tytul: '' })],
        ['same spacje', JSON.stringify({ tytul: '   ' })],
        ['brak pola tytul', JSON.stringify({})],
        ['niepoprawny JSON', 'to nie jest JSON'],
    ])('odrzuca zapytanie (%s) ze statusem 400', async (_opis, body) => {
        const res = await POST(zapytaniePost(body));

        expect(res.status).toBe(400);
        expect(await res.json()).toEqual({ blad: 'Tytuł zadania nie może być pusty' });
    });
});
