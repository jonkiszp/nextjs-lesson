import test, { expect } from "@playwright/test";

// Najpierw uruchom `npm run dev`.

test('kliknięcie otwiera modal z własnym adresem, a F5 pokazuje pełną stronę', async ({ page }) => {
    await page.goto('http://localhost:3000/modal');
    await page.getByRole('link', { name: 'Morze' }).click();

    // Adres się zmienił, zdjęcie jest w okienku, a galeria nadal jest pod spodem
    await expect(page).toHaveURL(/\/modal\/zdjecie\/morze$/);
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Otwarte w modalu (przechwycona trasa)')).toBeVisible();
    await expect(page.locator('h1')).toHaveText('Galeria z modalem');

    // Po odświeżeniu: ten sam adres, ale pełna strona zamiast okienka
    await page.reload();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText('Pełna strona (np. po odświeżeniu)')).toBeVisible();
});

test('Esc, „Wstecz” i kliknięcie w tło zamykają modal', async ({ page }) => {
    await page.goto('http://localhost:3000/modal');
    const okienko = page.getByRole('dialog');

    await page.getByRole('link', { name: 'Las' }).click();
    await expect(okienko).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(/\/modal$/);
    await expect(okienko).toHaveCount(0);

    await page.getByRole('link', { name: 'Zorza' }).click();
    await expect(okienko).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/modal$/);
    await expect(okienko).toHaveCount(0);

    await page.getByRole('link', { name: 'Miasto' }).click();
    await expect(okienko).toBeVisible();
    await page.mouse.click(10, 10); // lewy górny róg – przyciemnione tło
    await expect(page).toHaveURL(/\/modal$/);
    await expect(okienko).toHaveCount(0);
});
