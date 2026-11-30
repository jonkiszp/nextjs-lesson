import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import ObrazkiPage from '../app/obrazki/page';

// next/jest podmienia import "./gory.jpg" na atrapę { src: '/img.jpg', width: 40, height: 40 }

describe('Strona /obrazki', () => {
    it('wyświetla oba obrazki', () => {
        render(<ObrazkiPage />);
        expect(screen.getByAltText('Las nocą')).toBeInTheDocument();
        expect(screen.getByAltText('Góry o zachodzie słońca')).toBeInTheDocument();
    });

    it('obrazek z public ma podany rozmiar', () => {
        render(<ObrazkiPage />);
        const las = screen.getByAltText('Las nocą');
        expect(las).toHaveAttribute('width', '600');
        expect(las).toHaveAttribute('height', '400');
    });

    it('obrazki idą przez optymalizator /_next/image', () => {
        render(<ObrazkiPage />);
        expect(screen.getByAltText('Las nocą').getAttribute('src')).toContain('/_next/image?url=%2Fobrazki%2Flas.jpg');
    });
});
