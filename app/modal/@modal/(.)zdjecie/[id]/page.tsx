// Przechwycona trasa: (.)zdjecie = „przechwyć /modal/zdjecie/… z tego samego poziomu”.
// Działa tylko przy kliknięciu linku w aplikacji – wtedy zamiast pełnej strony pokazujemy okienko.
// Po odświeżeniu (F5) Next wyrenderuje zwykłą stronę z app/modal/zdjecie/[id]/page.tsx.
import { notFound } from "next/navigation";
import { pobierzZdjecie } from "@/lib/zdjecia";
import Modal from "../../../Modal";
import Szczegoly from "../../../Szczegoly";

export default async function ZdjecieWModalu({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const zdjecie = pobierzZdjecie(id);
    if (!zdjecie) notFound();

    return (
        <Modal>
            <Szczegoly zdjecie={zdjecie} />
        </Modal>
    );
}
