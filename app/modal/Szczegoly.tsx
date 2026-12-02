// Treść zdjęcia – ta sama w modalu i na pełnej stronie (zmienia się tylko „rama” dookoła)
import Image from "next/image";
import type { Zdjecie } from "@/lib/zdjecia";

export default function Szczegoly({ zdjecie }: { zdjecie: Zdjecie }) {
    return (
        <>
            <Image
                src={zdjecie.src}
                alt={zdjecie.tytul}
                width={1200}
                height={800}
                sizes="(max-width: 900px) 100vw, 860px"
                style={{ width: "100%", height: "auto" }}
                className="rounded"
                loading="eager"
            />
            <h2 className="text-xl font-bold mt-3">{zdjecie.tytul}</h2>
            <p>{zdjecie.opis}</p>
        </>
    );
}
