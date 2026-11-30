import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { ImageConfigContext } from 'next/dist/shared/lib/image-config-context.shared-runtime';
import { imageConfigDefault } from 'next/dist/shared/lib/image-config';
import ObrazkiPage from '../app/obrazki/page';
import nextConfig from '../next.config';

// next/jest podmienia import "./gory.jpg" na atrapę { src: '/img.jpg', width: 40, height: 40 }

// W `next dev` Next sam przekazuje ustawienia `images` z next.config.ts do <Image>,
// w Jeście trzeba to zrobić ręcznie (inaczej quality={10} zostałoby zamienione na 75)
function renderPage() {
    render(
        <ImageConfigContext.Provider value={{ ...imageConfigDefault, ...nextConfig.images }}>
            <ObrazkiPage />
        </ImageConfigContext.Provider>,
    );
}

describe('Strona /obrazki – podstawy', () => {
    it('wyświetla oba obrazki', () => {
        renderPage();
        expect(screen.getByAltText('Las nocą')).toBeInTheDocument();
        expect(screen.getByAltText('Góry o zachodzie słońca')).toBeInTheDocument();
    });

    it('obrazek z public ma podany rozmiar', () => {
        renderPage();
        const las = screen.getByAltText('Las nocą');
        expect(las).toHaveAttribute('width', '600');
        expect(las).toHaveAttribute('height', '400');
    });

    it('obrazki idą przez optymalizator /_next/image', () => {
        renderPage();
        expect(screen.getByAltText('Las nocą').getAttribute('src')).toContain('/_next/image?url=%2Fobrazki%2Flas.jpg');
    });
});

describe('Strona /obrazki – jakość', () => {
    it('każdy obrazek ma swoją jakość w adresie (q=...)', () => {
        renderPage();
        expect(screen.getByAltText('Jakość 10').getAttribute('src')).toMatch(/&q=10$/);
        expect(screen.getByAltText('Jakość 75').getAttribute('src')).toMatch(/&q=75$/);
        expect(screen.getByAltText('Jakość 100').getAttribute('src')).toMatch(/&q=100$/);
    });

    it('użyte jakości są dopisane w next.config.ts', () => {
        expect(nextConfig.images?.qualities).toEqual([10, 75, 100]);
    });
});

describe('Strona /obrazki – RWD', () => {
    it('obraz z sizes dostaje srcset z wieloma szerokościami (640w, 750w, ...)', () => {
        renderPage();
        const img = screen.getByAltText('Góry – pełna szerokość');
        expect(img).toHaveAttribute('sizes', '100vw');
        expect(img.getAttribute('srcset')).toContain('640w');
        expect(img.getAttribute('srcset')).toContain('1920w');
    });

    it('obraz w siatce ma sizes zgodne z układem kolumn', () => {
        renderPage();
        expect(screen.getByAltText('Las – siatka')).toHaveAttribute('sizes', '(max-width: 768px) 100vw, 50vw');
        expect(screen.getByAltText('Góry – siatka')).toHaveAttribute('sizes', '(max-width: 768px) 100vw, 50vw');
    });

    it('obraz z fill wypełnia kontener i jest przycinany (cover)', () => {
        renderPage();
        const baner = screen.getByAltText('Baner z górami');
        expect(baner).not.toHaveAttribute('width');
        expect(baner).toHaveStyle({ position: 'absolute', objectFit: 'cover' });
    });
});
