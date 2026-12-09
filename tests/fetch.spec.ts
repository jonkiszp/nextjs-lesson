import test, { expect, type Page } from "@playwright/test";

// Najpierw uruchom `npm run dev`.
const ADRES = 'http://localhost:3000/fetch';

// Komunikat o błędzie z Zadania.tsx. Samo getByRole('alert') nie wystarczy –
// Next.js ma na każdej stronie własny, pusty element role="alert" (informuje czytniki ekranu o zmianie strony).
const komunikat = (page: Page, tekst: string) => page.getByRole('alert').filter({ hasText: tekst });

test('kursy NBP są w HTML-u od serwera (fetch na serwerze)', async ({ page, request }) => {
    // Surowy HTML, bez uruchamiania JavaScriptu – kursy już w nim są, bo pobrał je serwer
    const html = await (await request.get(ADRES)).text();
    expect(html).toContain('USD');

    // Przeglądarka sama nie pyta NBP – w ruchu sieciowym strony nie ma takiego zapytania
    const zapytaniaDoNbp: string[] = [];
    page.on('request', (r) => {
        if (r.url().includes('api.nbp.pl')) zapytaniaDoNbp.push(r.url());
    });
    await page.goto(ADRES);
    // exact: true – bez tego „EUR” pasowałoby też do komórki „euro” (wielkość liter nie ma znaczenia)
    await expect(page.getByRole('cell', { name: 'EUR', exact: true })).toBeVisible();
    expect(zapytaniaDoNbp).toEqual([]);
});

test('lista zadań: GET po wejściu, POST po kliknięciu „Dodaj”', async ({ page, browserName }) => {
    await page.goto(ADRES);
    await expect(page.getByText('Przeczytać dokumentację fetch')).toBeVisible();

    // Unikalny tytuł – testy w kilku przeglądarkach dopisują do tej samej listy na serwerze
    const tytul = `Zadanie z testu ${browserName} ${Date.now()}`;
    await page.getByLabel('Nowe zadanie').fill(tytul);

    // Czekamy na zapytanie POST wysłane przez fetch
    const [post] = await Promise.all([
        page.waitForRequest((r) => r.url().endsWith('/api/zadania') && r.method() === 'POST'),
        page.getByRole('button', { name: 'Dodaj' }).click(),
    ]);
    expect(post.postDataJSON()).toEqual({ tytul });
    await expect(page.getByText(tytul)).toBeVisible();

    // Zadanie zapisało się na serwerze – jest też po odświeżeniu strony
    await page.reload();
    await expect(page.getByText(tytul)).toBeVisible();
});

test('pusty tytuł – serwer odpowiada 400 i pokazujemy jego komunikat', async ({ page }) => {
    await page.goto(ADRES);
    await expect(page.getByText('Przeczytać dokumentację fetch')).toBeVisible();

    await page.getByRole('button', { name: 'Dodaj' }).click();

    await expect(komunikat(page, 'Tytuł zadania nie może być pusty')).toBeVisible();
});

test('błąd 500 i brak sieci – podmieniamy odpowiedź /api/zadania', async ({ page }) => {
    // page.route przechwytuje zapytania PRZEGLĄDARKI – zamiast serwera odpowiada test
    await page.route('**/api/zadania', (route) => route.fulfill({ status: 500, body: '' }));
    await page.goto(ADRES);
    await expect(komunikat(page, 'Błąd serwera: 500')).toBeVisible();

    // route.abort() udaje zerwane połączenie – wtedy fetch rzuca wyjątek
    await page.unroute('**/api/zadania');
    await page.route('**/api/zadania', (route) => route.abort());
    await page.reload();
    await expect(komunikat(page, 'Brak połączenia z serwerem')).toBeVisible();
});
