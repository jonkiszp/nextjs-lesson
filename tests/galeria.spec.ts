import test, { expect } from "@playwright/test";

// Najpierw uruchom `npm run dev`.

declare global {
    interface Window {
        przejscia: number;
    }
}

test('kliknięcie zdjęcia i powrót linkiem uruchamiają View Transition', async ({ page }) => {
    // Liczymy wywołania document.startViewTransition – tej funkcji przeglądarki używa React do animacji
    await page.addInitScript(() => {
        window.przejscia = 0;
        const oryginal = document.startViewTransition?.bind(document);
        if (oryginal) {
            document.startViewTransition = (...args: Parameters<typeof oryginal>) => {
                window.przejscia++;
                return oryginal(...args);
            };
        }
    });
    const liczbaPrzejsc = () => page.evaluate(() => window.przejscia);

    await page.goto('http://localhost:3000/galeria');

    // Galeria → zdjęcie
    await page.getByRole('link', { name: 'Morze' }).click();
    await expect(page).toHaveURL(/\/galeria\/morze$/);
    await expect(page.getByRole('heading', { name: 'Morze' })).toBeVisible();
    await expect.poll(liczbaPrzejsc).toBe(1);

    // Zdjęcie → galeria (animacja w drugą stronę)
    await page.getByRole('link', { name: '← Wróć do galerii' }).click();
    await expect(page).toHaveURL(/\/galeria$/);
    await expect.poll(liczbaPrzejsc).toBe(2);
});
