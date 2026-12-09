// fetch – pobieranie danych na dwa sposoby:
//   1. na SERWERZE (Server Component) – kursy walut z API NBP
//   2. w PRZEGLĄDARCE (Client Component) – lista zadań z naszego API /api/zadania
import { pobierzKursy } from "./nbp";
import Zadania from "./Zadania";

const WALUTY = ["USD", "EUR", "GBP", "CHF"];

export default async function FetchPage() {
    // Komponent serwerowy może być async, więc po prostu czekamy na dane (await).
    // Ten kod działa tylko na serwerze – przeglądarka dostaje gotowy HTML,
    // dlatego zapytania do NBP NIE zobaczysz w DevTools → Network.
    // .catch(() => null) – gdy NBP nie odpowiada, pokażemy komunikat zamiast strony błędu
    const tabela = await pobierzKursy().catch(() => null);

    return (
        <main style={{ padding: 20 }}>
            <h1 className="text-2xl font-bold">fetch – pobieranie danych</h1>

            <section className="border border-gray-300 rounded p-3 mt-4">
                <h2 className="font-bold">1. Kursy walut NBP (fetch na serwerze)</h2>
                {tabela ? (
                    <>
                        <table className="mt-2">
                            <thead>
                                <tr>
                                    <th className="text-left pr-6">Waluta</th>
                                    <th className="text-left pr-6">Kod</th>
                                    <th className="text-right">Kurs (zł)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tabela.rates
                                    .filter((k) => WALUTY.includes(k.code))
                                    .map((k) => (
                                        <tr key={k.code}>
                                            <td className="pr-6">{k.currency}</td>
                                            <td className="pr-6">{k.code}</td>
                                            <td className="text-right">{k.mid.toFixed(4)}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                        <p className="text-sm text-gray-500 mt-2">
                            Tabela {tabela.no} z dnia {tabela.effectiveDate}
                        </p>
                    </>
                ) : (
                    <p className="text-red-600 mt-2">Nie udało się pobrać kursów walut.</p>
                )}
            </section>

            <Zadania />
        </main>
    );
}
