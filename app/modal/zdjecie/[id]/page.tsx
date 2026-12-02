// Pełna strona zdjęcia – widoczna po wejściu z linku, odświeżeniu (F5) albo otwarciu w nowej karcie
import Link from "next/link";
import { notFound } from "next/navigation";
import { pobierzZdjecie } from "@/lib/zdjecia";
import Szczegoly from "../../Szczegoly";

export default async function ZdjeciePelnaStrona({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const zdjecie = pobierzZdjecie(id);
    if (!zdjecie) notFound();

    return (
        <main style={{ padding: 20, maxWidth: 900 }}>
            <Link href="/modal">← Wróć do galerii</Link>
            <p className="text-sm text-gray-500 mt-3">Pełna strona (np. po odświeżeniu)</p>
            <Szczegoly zdjecie={zdjecie} />
        </main>
    );
}
