// Modal z własnym adresem URL (jak na Instagramie)
import Image from "next/image";
import Link from "next/link";
import { zdjecia } from "@/lib/zdjecia";

export default function ModalGaleriaPage() {
    return (
        <main style={{ padding: 20 }}>
            <h1 className="text-2xl font-bold">Galeria z modalem</h1>
            <ul className="list-disc ml-6">
                <li>Kliknij zdjęcie – otworzy się w okienku, a adres zmieni się na /modal/zdjecie/…</li>
                <li>Odśwież stronę (F5) – zobaczysz pełną stronę zdjęcia zamiast okienka.</li>
                <li>„Wstecz”, Esc albo kliknięcie w tło zamyka okienko.</li>
            </ul>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                {zdjecia.map((z) => (
                    // Zwykły link do /modal/zdjecie/[id] – to Next „przechwytuje” go i pokazuje modal
                    <Link key={z.id} href={`/modal/zdjecie/${z.id}`}>
                        <Image
                            src={z.src}
                            alt={z.tytul}
                            width={1200}
                            height={800}
                            sizes="(max-width: 768px) 50vw, 33vw"
                            style={{ width: "100%", height: "auto" }}
                            className="rounded"
                            loading="eager" // zdjęcia widać od razu po wejściu – nie ładuj ich leniwie
                        />
                        <p>{z.tytul}</p>
                    </Link>
                ))}
            </div>
        </main>
    );
}
