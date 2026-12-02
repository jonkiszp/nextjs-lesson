import test, { expect } from "@playwright/test";

// Streaming sprawdzamy w prawdziwej przeglądarce – tylko serwer Next potrafi wysyłać stronę kawałkami.
// Najpierw uruchom `npm run dev`.

test('sekcje /streaming pojawiają się po kolei', async ({ page }) => {
    // waitUntil: 'commit' – nie czekamy na koniec ładowania, chcemy widzieć stronę w trakcie
    await page.goto('http://localhost:3000/streaming', { waitUntil: 'commit' });

    // 1. Od razu: szkielet z loading.tsx
    await expect(page.getByText('Ładowanie całej strony')).toBeVisible();

    // 2. Po ~1 s: nagłówek, ale produktów jeszcze nie ma
    await expect(page.getByRole('heading', { name: 'Witaj, Anna!' })).toBeVisible();
    await expect(page.getByText('Laptop')).toBeHidden();

    // 3. Po ~2 s: produkty są, opinii jeszcze nie ma
    await expect(page.getByText('Laptop')).toBeVisible();
    await expect(page.getByText('„Polecam”')).toBeHidden();

    // 4. Pogoda: dane albo komunikat o błędzie (serwis psuje się losowo)
    await expect(page.getByText('3°C, pochmurno').or(page.getByText('Nie udało się wczytać'))).toBeVisible();

    // 5. Na końcu opinie
    await expect(page.getByText('„Polecam”')).toBeVisible();
});

test('błąd pogody nie psuje reszty strony, a „Spróbuj ponownie” go naprawia', async ({ page }) => {
    test.setTimeout(90_000);
    const blad = page.getByText('Nie udało się wczytać');

    // Pogoda psuje się losowo (50%) – odświeżamy, aż trafimy na błąd
    for (let proba = 0; proba < 10 && !(await blad.isVisible()); proba++) {
        await page.goto('http://localhost:3000/streaming');
    }
    await expect(blad).toBeVisible();

    // Pozostałe sekcje działają normalnie
    await expect(page.getByText('Laptop')).toBeVisible();
    await expect(page.getByText('„Polecam”')).toBeVisible();

    // Klikamy „Spróbuj ponownie”, aż pogoda się wczyta
    for (let proba = 0; proba < 10 && (await blad.isVisible()); proba++) {
        await page.getByRole('button', { name: 'Spróbuj ponownie' }).click();
        await expect(page.getByText('3°C, pochmurno').or(blad)).toBeVisible();
        await page.waitForTimeout(4500); // ponowne pobranie strony trwa ~4 s
    }
    await expect(page.getByText('3°C, pochmurno')).toBeVisible();
});
