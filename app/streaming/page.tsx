// Streaming – strona pojawia się kawałkami, zamiast czekać na najwolniejsze dane
import { Suspense } from "react";
import { connection } from "next/server";
import { pobierzUzytkownika } from "./dane";
import { Opinie, Pogoda, Produkty, Szkielet } from "./sekcje";
import GranicaBledu from "./GranicaBledu";

export default async function StreamingPage() {
    // Renderuj przy każdym żądaniu. Bez tego `next build` wygenerowałby stronę raz,
    // statycznie – i w produkcji nie byłoby czego „streamować”.
    await connection();

    // 1. Strona czeka na użytkownika (1 s) – w tym czasie widać loading.tsx
    const uzytkownik = await pobierzUzytkownika();

    return (
        <main style={{ padding: 20 }}>
            <h1 className="text-2xl font-bold">Witaj, {uzytkownik.imie}!</h1>
            <p>Każda sekcja doładowuje się osobno, gdy tylko jej dane będą gotowe.</p>

            {/* 2. Każda sekcja w osobnym <Suspense> – nie czekają na siebie nawzajem */}
            <Suspense fallback={<Szkielet tytul="Produkty (1 s)" />}>
                <Produkty />
            </Suspense>

            {/* 3. Sekcja, która czasem się psuje – błąd zastąpi tylko ją, reszta strony działa dalej */}
            <GranicaBledu tytul="Pogoda (2 s)">
                <Suspense fallback={<Szkielet tytul="Pogoda (2 s)" />}>
                    <Pogoda />
                </Suspense>
            </GranicaBledu>

            <Suspense fallback={<Szkielet tytul="Opinie (3 s)" />}>
                <Opinie />
            </Suspense>
        </main>
    );
}
