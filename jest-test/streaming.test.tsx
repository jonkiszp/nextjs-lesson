import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import Loading from '../app/streaming/loading';
import GranicaBledu from '../app/streaming/GranicaBledu';
import { Pogoda, Produkty, Szkielet } from '../app/streaming/sekcje';
import { pobierzPogode, pobierzUzytkownika } from '../app/streaming/dane';

// Całej strony (async Server Components + streaming) nie da się wyrenderować w jsdom –
// to potrafi tylko serwer Next. Tu testujemy części osobno, a kolejność pojawiania się
// sekcji sprawdza test Playwright: tests/streaming.spec.ts

// Udawany zegar: zamiast naprawdę czekać 1–3 s, przesuwamy czas ręcznie
beforeEach(() => jest.useFakeTimers());
afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});

describe('dane – udawane wolne API', () => {
    it('pobierzUzytkownika odpowiada dopiero po 1 s', async () => {
        let gotowe = false;
        pobierzUzytkownika().then(() => (gotowe = true));

        await jest.advanceTimersByTimeAsync(999);
        expect(gotowe).toBe(false);

        await jest.advanceTimersByTimeAsync(1);
        expect(gotowe).toBe(true);
    });

    it('pobierzPogode rzuca błąd, gdy serwis „ma pecha”', async () => {
        jest.spyOn(Math, 'random').mockReturnValue(0);
        const pogoda = pobierzPogode();
        const sprawdzenie = expect(pogoda).rejects.toThrow('Serwis pogody nie odpowiada');
        await jest.advanceTimersByTimeAsync(2000);
        await sprawdzenie;
    });
});

describe('sekcje', () => {
    it('Produkty pokazują listę po 1 s', async () => {
        const sekcja = Produkty();
        await jest.advanceTimersByTimeAsync(1000);
        render(await sekcja);
        expect(screen.getByText('Laptop')).toBeInTheDocument();
    });

    it('Pogoda pokazuje temperaturę, gdy serwis działa', async () => {
        jest.spyOn(Math, 'random').mockReturnValue(0.99);
        const sekcja = Pogoda();
        await jest.advanceTimersByTimeAsync(2000);
        render(await sekcja);
        expect(screen.getByText('3°C, pochmurno')).toBeInTheDocument();
    });

    it('Szkielet (fallback Suspense) ma tytuł sekcji i napis o ładowaniu', () => {
        render(<Szkielet tytul="Produkty (1 s)" />);
        expect(screen.getByRole('heading', { name: 'Produkty (1 s)' })).toBeInTheDocument();
        expect(screen.getByText(/fallback z <Suspense>/)).toBeInTheDocument();
    });

    it('loading.tsx pokazuje szkielet całej strony', () => {
        render(<Loading />);
        expect(screen.getByText(/loading\.tsx/)).toBeInTheDocument();
    });
});

describe('GranicaBledu (catchError)', () => {
    it('błąd w sekcji zastępuje tylko tę sekcję', () => {
        jest.spyOn(console, 'error').mockImplementation(() => {}); // React loguje złapane błędy
        function Zepsuta(): React.ReactNode {
            throw new Error('Serwis pogody nie odpowiada');
        }

        render(
            <>
                <p>Inna sekcja</p>
                <GranicaBledu tytul="Pogoda">
                    <Zepsuta />
                </GranicaBledu>
            </>,
        );

        expect(screen.getByText('Nie udało się wczytać danych.')).toBeInTheDocument();
        expect(screen.getByText('Szczegóły: Serwis pogody nie odpowiada')).toBeInTheDocument(); // tylko poza produkcją
        expect(screen.getByRole('button', { name: 'Spróbuj ponownie' })).toBeInTheDocument();
        expect(screen.getByText('Inna sekcja')).toBeInTheDocument();
    });
});
