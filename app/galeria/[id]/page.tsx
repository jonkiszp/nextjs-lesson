// Strona jednego zdjęcia – duże zdjęcie ma TĘ SAMĄ nazwę ViewTransition co miniatura w galerii
import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pobierzZdjecie, zdjecia } from "@/lib/zdjecia";

// Strony zdjęć powstają przy buildzie (SSG), więc po kliknięciu są od razu gotowe.
// To ważne: animacja działa tylko, gdy nowa strona pojawi się od razu (bez loading.tsx).
export function generateStaticParams() {
    return zdjecia.map((z) => ({ id: z.id }));
}

export default async function ZdjeciePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const zdjecie = pobierzZdjecie(id);
    if (!zdjecie) notFound();

    return (
        <main style={{ padding: 20, maxWidth: 900 }}>
            <Link href="/galeria">← Wróć do galerii</Link>

            <ViewTransition name={`zdjecie-${zdjecie.id}`}>
                <Image
                    src={zdjecie.src}
                    alt={zdjecie.tytul}
                    width={1200}
                    height={800}
                    sizes="(max-width: 900px) 100vw, 860px"
                    style={{ width: "100%", height: "auto" }}
                    className="rounded mt-3"
                    loading="eager" // duże zdjęcie musi się ładować od razu, żeby było widoczne w animacji
                />
            </ViewTransition>

            <h1 className="text-2xl font-bold mt-3">{zdjecie.tytul}</h1>
            <p>{zdjecie.opis}</p>
        </main>
    );
}
