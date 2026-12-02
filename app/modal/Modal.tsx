"use client";

// Okienko (modal) oparte na HTML-owym <dialog>.
// showModal() daje za darmo: przyciemnione tło, zamykanie klawiszem Esc i fokus w środku okienka.
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function Modal({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
    }, []);

    return (
        <dialog
            ref={dialog}
            // Zamknięcie okienka (Esc, przycisk, kliknięcie w tło) = cofnięcie się w historii do /modal
            onClose={() => router.back()}
            // Kliknięcie w samo tło (poza treścią) zamyka okienko
            onClick={(e) => e.target === dialog.current && dialog.current.close()}
            className="m-auto w-[90vw] max-w-3xl rounded backdrop:bg-black/60"
        >
            <div className="p-4">
                <p className="text-sm text-gray-500">Otwarte w modalu (przechwycona trasa)</p>
                {children}
                <button className="border border-gray-400 rounded px-2 py-1 mt-3" onClick={() => dialog.current?.close()}>
                    Zamknij
                </button>
            </div>
        </dialog>
    );
}
