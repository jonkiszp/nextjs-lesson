// View Transitions – miniatura płynnie „przelatuje” na stronę ze zdjęciem
import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { zdjecia } from "@/lib/zdjecia";

export default function GaleriaPage() {
    return (
        <main style={{ padding: 20 }}>
            <h1 className="text-2xl font-bold">Galeria (View Transitions)</h1>
            <p>Kliknij zdjęcie – przeleci na nową stronę. Link „Wróć do galerii” odtwarza animację w drugą stronę.</p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                {zdjecia.map((z) => (
                    <Link key={z.id} href={`/galeria/${z.id}`}>
                        {/* Ta sama nazwa (name) tutaj i na stronie zdjęcia = „to ten sam element”.
                            React sam animuje zmianę jego rozmiaru i położenia. */}
                        <ViewTransition name={`zdjecie-${z.id}`}>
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
                        </ViewTransition>
                        <p>{z.tytul}</p>
                    </Link>
                ))}
            </div>
        </main>
    );
}
