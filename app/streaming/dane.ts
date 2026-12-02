// Udawane wolne źródła danych (w prawdziwej aplikacji: baza danych, zewnętrzne API)

export function czekaj(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Jak często „serwis pogody” ma się psuć (0 = nigdy, 1 = zawsze) – zmień na 1, żeby pokazać błąd
export const SZANSA_BLEDU = 0.5;

export async function pobierzUzytkownika() {
    await czekaj(1000);
    return { imie: "Anna" };
}

export async function pobierzProdukty() {
    await czekaj(1000);
    return ["Laptop", "Monitor", "Klawiatura"];
}

export async function pobierzPogode() {
    await czekaj(2000);
    if (Math.random() < SZANSA_BLEDU) {
        throw new Error("Serwis pogody nie odpowiada");
    }
    return { temperatura: 3, opis: "pochmurno" };
}

export async function pobierzOpinie() {
    await czekaj(3000);
    return ["Szybka dostawa!", "Polecam", "Dobre ceny"];
}
