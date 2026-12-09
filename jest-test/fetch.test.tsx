import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import FetchPage from '../app/fetch/page';
import Zadania from '../app/fetch/Zadania';
import { ADRES_NBP, pobierzKursy } from '../app/fetch/nbp';

// W testach nie łączymy się z internetem – podmieniamy globalną funkcję fetch na atrapę (mock)
const mockFetch = jest.fn();

// Udawana odpowiedź serwera: tylko to, czego używa nasz kod (ok, status, json())
function odpowiedz(dane: unknown, status = 200) {
    return Promise.resolve({
        ok: status >= 200 && status < 300,
        status,
        json: () => Promise.resolve(dane),
    });
}

const tabelaNbp = {
    no: '236/A/NBP/2026',
    effectiveDate: '2026-12-04',
    rates: [
        { currency: 'dolar amerykański', code: 'USD', mid: 4.1175 },
        { currency: 'euro', code: 'EUR', mid: 4.449 },
        { currency: 'bat (Tajlandia)', code: 'THB', mid: 0.1209 },
    ],
};

beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch;
});

describe('pobierzKursy (fetch na serwerze)', () => {
    it('pyta NBP i zapamiętuje odpowiedź na godzinę', async () => {
        mockFetch.mockReturnValue(odpowiedz([tabelaNbp]));

        const tabela = await pobierzKursy();

        expect(mockFetch).toHaveBeenCalledWith(ADRES_NBP, { next: { revalidate: 3600 } });
        expect(tabela).toEqual(tabelaNbp);
    });

    it('rzuca błąd, gdy NBP odpowie statusem innym niż 2xx', async () => {
        mockFetch.mockReturnValue(odpowiedz({}, 500));

        await expect(pobierzKursy()).rejects.toThrow('NBP odpowiedział błędem 500');
    });
});

describe('strona /fetch', () => {
    // Strona pyta NBP, a komponent Zadania – nasze API. Atrapa odpowiada w zależności od adresu.
    function ustawSerwer(nbp: Promise<unknown>) {
        mockFetch.mockImplementation((url: string) => (url === ADRES_NBP ? nbp : odpowiedz([])));
    }

    it('pokazuje tylko wybrane waluty z tabeli NBP', async () => {
        ustawSerwer(odpowiedz([tabelaNbp]));

        render(await FetchPage());

        expect(screen.getByRole('cell', { name: 'USD' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: '4.1175' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'EUR' })).toBeInTheDocument();
        expect(screen.queryByText('THB')).not.toBeInTheDocument();
        expect(screen.getByText('Tabela 236/A/NBP/2026 z dnia 2026-12-04')).toBeInTheDocument();
        await screen.findByRole('list'); // czekamy, aż Zadania skończą ładowanie
    });

    it('gdy NBP nie działa, pokazuje komunikat zamiast tabeli', async () => {
        ustawSerwer(Promise.reject(new TypeError('fetch failed')));

        render(await FetchPage());

        expect(screen.getByText('Nie udało się pobrać kursów walut.')).toBeInTheDocument();
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
        await screen.findByRole('list');
    });
});

describe('Zadania (fetch w przeglądarce)', () => {
    const lista = [
        { id: 1, tytul: 'Przeczytać dokumentację fetch' },
        { id: 2, tytul: 'Odrobić zadanie domowe' },
    ];

    it('najpierw pokazuje „Ładowanie…”, potem listę z GET /api/zadania', async () => {
        mockFetch.mockReturnValue(odpowiedz(lista));

        render(<Zadania />);

        expect(screen.getByText('Ładowanie…')).toBeInTheDocument();
        expect(await screen.findByText('Odrobić zadanie domowe')).toBeInTheDocument();
        expect(screen.queryByText('Ładowanie…')).not.toBeInTheDocument();
        expect(mockFetch).toHaveBeenCalledWith('/api/zadania', { signal: expect.any(AbortSignal) });
    });

    it('wysyła nowe zadanie jako JSON (POST) i dopisuje je do listy', async () => {
        mockFetch
            .mockReturnValueOnce(odpowiedz(lista)) // GET
            .mockReturnValueOnce(odpowiedz({ id: 3, tytul: 'Nauczyć się fetch' }, 201)); // POST
        render(<Zadania />);
        await screen.findByText('Odrobić zadanie domowe');

        const pole = screen.getByLabelText('Nowe zadanie');
        fireEvent.change(pole, { target: { value: 'Nauczyć się fetch' } });
        fireEvent.click(screen.getByRole('button', { name: 'Dodaj' }));

        expect(await screen.findByText('Nauczyć się fetch')).toBeInTheDocument();
        expect(mockFetch).toHaveBeenLastCalledWith('/api/zadania', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tytul: 'Nauczyć się fetch' }),
        });
        expect(pole).toHaveValue(''); // pole wyczyszczone po dodaniu
    });

    it('pokazuje komunikat z serwera, gdy POST zwróci 400', async () => {
        mockFetch
            .mockReturnValueOnce(odpowiedz(lista))
            .mockReturnValueOnce(odpowiedz({ blad: 'Tytuł zadania nie może być pusty' }, 400));
        render(<Zadania />);
        await screen.findByText('Odrobić zadanie domowe');

        fireEvent.click(screen.getByRole('button', { name: 'Dodaj' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Tytuł zadania nie może być pusty');
        expect(screen.getAllByRole('listitem')).toHaveLength(2); // nic nie dopisano
    });

    it('status 500 przy GET to nie wyjątek – sprawdzamy res.ok', async () => {
        mockFetch.mockReturnValue(odpowiedz({}, 500));

        render(<Zadania />);

        expect(await screen.findByRole('alert')).toHaveTextContent('Błąd serwera: 500');
    });

    it('brak sieci (fetch rzuca wyjątek) → komunikat o braku połączenia', async () => {
        mockFetch.mockRejectedValue(new TypeError('Failed to fetch'));

        render(<Zadania />);

        expect(await screen.findByRole('alert')).toHaveTextContent('Brak połączenia z serwerem');
    });
});
