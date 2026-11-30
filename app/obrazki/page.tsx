// Przykłady komponentu <Image> z next/image
import Image from "next/image";
import gory from "./gory.jpg";

export default function ObrazkiPage() {
    return (
        <main style={{ padding: 20 }}>
            <h1 className="text-2xl font-bold">Obrazki w Next.js</h1>

            {/* ---------- PODSTAWY ---------- */}
            <h2 className="text-xl font-bold mt-6">Podstawy</h2>

            {/* 1. Obraz z folderu public/ – trzeba podać width i height */}
            <Image src="/obrazki/las.jpg" alt="Las nocą" width={600} height={400} />

            {/* 2. Obraz zaimportowany – Next sam zna jego rozmiar, więc wystarczy szerokość */}
            <Image src={gory} alt="Góry o zachodzie słońca" width={600} placeholder="blur" />

            {/* ---------- JAKOŚĆ ---------- */}
            <h2 className="text-xl font-bold mt-6">Jakość (quality)</h2>
            <p>Domyślnie 75. Inne wartości trzeba dopisać w next.config.ts → images.qualities.</p>

            {/* 3. Ten sam obraz w 3 jakościach – porównaj wygląd i rozmiar plików w DevTools → Network */}
            <div className="flex flex-wrap gap-2">
                {[10, 75, 100].map((q) => (
                    <figure key={q}>
                        <Image src={gory} alt={`Jakość ${q}`} width={600} quality={q} />
                        <figcaption>quality={q}</figcaption>
                    </figure>
                ))}
            </div>

            {/* ---------- RWD ---------- */}
            <h2 className="text-xl font-bold mt-6">RWD – obraz dopasowuje się do ekranu</h2>
            <p>Zmień szerokość okna i zobacz w DevTools → Network, że pobierany jest plik innej szerokości (w=…).</p>

            {/* 4. Pełna szerokość: CSS ustala rozmiar na ekranie, a `sizes` mówi przeglądarce,
                  jaki plik ma pobrać (100vw = cała szerokość okna) */}
            <Image
                src={gory}
                alt="Góry – pełna szerokość"
                sizes="100vw"
                style={{ width: "100%", height: "auto" }}
            />

            {/* 5. Siatka: na telefonie 1 kolumna, od 768px (md) 2 kolumny.
                  `sizes` opisuje to samo co CSS → na komputerze pobierze się obraz o połowę węższy */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                <Image
                    src="/obrazki/las.jpg"
                    alt="Las – siatka"
                    width={1200} // tu width/height to tylko proporcje,
                    height={800} // rozmiar na ekranie ustala CSS
                    sizes="(max-width: 768px) 100vw, 50vw"
                    style={{ width: "100%", height: "auto" }}
                />
                <Image
                    src={gory}
                    alt="Góry – siatka"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    style={{ width: "100%", height: "auto" }}
                />
            </div>

            {/* 6. fill – obraz wypełnia kontener (np. baner). Rodzic musi mieć position: relative.
                  objectFit: "cover" przycina obraz zamiast go rozciągać */}
            <div style={{ position: "relative", height: 200 }} className="mt-2">
                <Image src={gory} alt="Baner z górami" fill sizes="100vw" style={{ objectFit: "cover" }} />
            </div>
        </main>
    );
}
