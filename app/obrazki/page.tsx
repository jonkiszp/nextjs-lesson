// Prosty przykład komponentu <Image> z next/image
import Image from "next/image";
import gory from "./gory.jpg";

export default function ObrazkiPage() {
    return (
        <main style={{ padding: 20 }}>
            <h1>Obrazki w Next.js</h1>

            {/* 1. Obraz z folderu public/ – trzeba podać width i height */}
            <Image src="/obrazki/las.jpg" alt="Las nocą" width={600} height={400} />

            {/* 2. Obraz zaimportowany – Next sam zna jego rozmiar, więc wystarczy szerokość */}
            <Image src={gory} alt="Góry o zachodzie słońca" width={600} placeholder="blur" />
        </main>
    );
}
