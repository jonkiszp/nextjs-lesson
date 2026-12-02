// Sekcje strony – każda sama pobiera swoje dane (async Server Component)
import { pobierzOpinie, pobierzPogode, pobierzProdukty } from "./dane";

function Sekcja({ tytul, children }: { tytul: string; children: React.ReactNode }) {
    return (
        <section className="border border-gray-300 rounded p-3 mt-4">
            <h2 className="font-bold">{tytul}</h2>
            {children}
        </section>
    );
}

// Szary, pulsujący szkielet – widoczny, dopóki dane sekcji się nie wczytają
export function Szkielet({ tytul }: { tytul: string }) {
    return (
        <Sekcja tytul={tytul}>
            <div className="animate-pulse">
                <div className="h-4 w-full bg-gray-200 rounded mt-2" />
                <div className="h-4 w-2/3 bg-gray-200 rounded mt-2" />
            </div>
            <p className="text-sm text-gray-500 mt-2">Ładowanie… (fallback z &lt;Suspense&gt;)</p>
        </Sekcja>
    );
}

export async function Produkty() {
    const produkty = await pobierzProdukty();
    return (
        <Sekcja tytul="Produkty (1 s)">
            <ul>
                {produkty.map((p) => (
                    <li key={p}>{p}</li>
                ))}
            </ul>
        </Sekcja>
    );
}

export async function Pogoda() {
    const pogoda = await pobierzPogode();
    return (
        <Sekcja tytul="Pogoda (2 s)">
            <p>
                {pogoda.temperatura}°C, {pogoda.opis}
            </p>
        </Sekcja>
    );
}

export async function Opinie() {
    const opinie = await pobierzOpinie();
    return (
        <Sekcja tytul="Opinie (3 s)">
            <ul>
                {opinie.map((o) => (
                    <li key={o}>„{o}”</li>
                ))}
            </ul>
        </Sekcja>
    );
}
