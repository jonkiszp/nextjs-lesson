// Layout z dwoma „slotami”:
//  - children – zwykła strona (galeria albo pełna strona zdjęcia)
//  - modal    – zawartość folderu @modal (okienko nad stroną albo nic)
export default function ModalLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
    return (
        <>
            {children}
            {modal}
        </>
    );
}
