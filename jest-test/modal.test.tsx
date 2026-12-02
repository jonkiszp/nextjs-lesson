import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import Modal from '../app/modal/Modal';
import ZdjecieWModalu from '../app/modal/@modal/(.)zdjecie/[id]/page';
import ZdjeciePelnaStrona from '../app/modal/zdjecie/[id]/page';
import Default from '../app/modal/@modal/default';

// Udawany router – sprawdzamy, czy zamknięcie okienka cofa nas w historii
const mockBack = jest.fn();
jest.mock('next/navigation', () => ({
    useRouter: () => ({ back: mockBack }),
    notFound: jest.fn(() => {
        throw new Error('NEXT_NOT_FOUND');
    }),
}));

// jsdom nie ma metod showModal() i close() z <dialog> – dopisujemy proste wersje
beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
        this.open = false;
        this.dispatchEvent(new Event('close'));
    };
});
beforeEach(() => mockBack.mockClear());

describe('Modal', () => {
    it('otwiera się od razu i pokazuje treść', () => {
        render(<Modal>Treść okienka</Modal>);
        expect(screen.getByRole('dialog')).toHaveAttribute('open');
        expect(screen.getByText('Treść okienka')).toBeInTheDocument();
    });

    it('przycisk „Zamknij” cofa w historii (router.back)', () => {
        render(<Modal>Treść</Modal>);
        fireEvent.click(screen.getByRole('button', { name: 'Zamknij' }));
        expect(mockBack).toHaveBeenCalledTimes(1);
    });

    it('kliknięcie w tło zamyka, kliknięcie w treść – nie', () => {
        render(<Modal>Treść</Modal>);

        fireEvent.click(screen.getByText('Treść'));
        expect(mockBack).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole('dialog'));
        expect(mockBack).toHaveBeenCalledTimes(1);
    });
});

describe('Trasy /modal/zdjecie/[id]', () => {
    const params = Promise.resolve({ id: 'morze' });

    it('przechwycona trasa (@modal/(.)zdjecie) pokazuje zdjęcie w okienku', async () => {
        render(await ZdjecieWModalu({ params }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Otwarte w modalu (przechwycona trasa)')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Morze' })).toBeInTheDocument();
    });

    it('zwykła trasa (po odświeżeniu) pokazuje pełną stronę, bez okienka', async () => {
        render(await ZdjeciePelnaStrona({ params }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(screen.getByText('Pełna strona (np. po odświeżeniu)')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Morze' })).toBeInTheDocument();
    });

    it('nieznane zdjęcie → 404 (w modalu i na pełnej stronie)', async () => {
        const nieMa = Promise.resolve({ id: 'nie-ma' });
        await expect(ZdjecieWModalu({ params: nieMa })).rejects.toThrow('NEXT_NOT_FOUND');
        await expect(ZdjeciePelnaStrona({ params: nieMa })).rejects.toThrow('NEXT_NOT_FOUND');
    });

    it('slot @modal bez przechwycenia (default.tsx) nic nie pokazuje', () => {
        expect(Default()).toBeNull();
    });
});
