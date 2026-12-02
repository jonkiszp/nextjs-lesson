import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import GaleriaPage from '../app/galeria/page';
import ZdjeciePage, { generateStaticParams } from '../app/galeria/[id]/page';
import { zdjecia } from '../lib/zdjecia';

// <ViewTransition> jest tylko w wersji Reacta wbudowanej w Next (canary).
// Jest używa zwykłego `react` z node_modules, więc podmieniamy go na komponent, który po prostu
// wyświetla dzieci. Samą animację sprawdza test Playwright: tests/galeria.spec.ts
jest.mock('react', () => ({
    ...jest.requireActual('react'),
    ViewTransition: ({ children }: { children: React.ReactNode }) => children,
}));

// notFound() w Next.js rzuca specjalny błąd – w teście zastępujemy go własnym
jest.mock('next/navigation', () => ({
    notFound: jest.fn(() => {
        throw new Error('NEXT_NOT_FOUND');
    }),
}));

describe('Galeria /galeria', () => {
    it('pokazuje wszystkie zdjęcia jako linki do ich stron', () => {
        render(<GaleriaPage />);
        const linki = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
        expect(linki).toEqual(zdjecia.map((z) => `/galeria/${z.id}`));

        const obrazki = screen.getAllByRole('img').map((img) => img.getAttribute('alt'));
        expect(obrazki).toEqual(zdjecia.map((z) => z.tytul));
    });
});

describe('Strona zdjęcia /galeria/[id]', () => {
    it('pokazuje zdjęcie, tytuł i link powrotny', async () => {
        render(await ZdjeciePage({ params: Promise.resolve({ id: 'morze' }) }));
        expect(screen.getByRole('heading', { name: 'Morze' })).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Morze' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: '← Wróć do galerii' })).toHaveAttribute('href', '/galeria');
    });

    it('nieznane zdjęcie → 404', async () => {
        await expect(ZdjeciePage({ params: Promise.resolve({ id: 'nie-ma' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    });

    it('generateStaticParams tworzy stronę dla każdego zdjęcia (SSG)', () => {
        expect(generateStaticParams()).toEqual(zdjecia.map((z) => ({ id: z.id })));
    });
});
