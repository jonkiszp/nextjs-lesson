// Wspólne dane dla przykładów /galeria (View Transitions) i /modal (modal z własnym adresem URL).
// Wszystkie pliki leżą w public/zdjecia/ i mają rozmiar 1200×800 px.
export type Zdjecie = { id: string; tytul: string; opis: string; src: string };

export const zdjecia: Zdjecie[] = [
    { id: "gory", tytul: "Góry", opis: "Zachód słońca nad ośnieżonymi szczytami.", src: "/zdjecia/gory.jpg" },
    { id: "las", tytul: "Las", opis: "Świerkowy las w księżycową noc.", src: "/zdjecia/las.jpg" },
    { id: "morze", tytul: "Morze", opis: "Żaglówka na spokojnym morzu.", src: "/zdjecia/morze.jpg" },
    { id: "pustynia", tytul: "Pustynia", opis: "Kaktus wśród gorących wydm.", src: "/zdjecia/pustynia.jpg" },
    { id: "miasto", tytul: "Miasto", opis: "Wieżowce pod rozgwieżdżonym niebem.", src: "/zdjecia/miasto.jpg" },
    { id: "zorza", tytul: "Zorza", opis: "Zorza polarna nad zaśnieżonymi wzgórzami.", src: "/zdjecia/zorza.jpg" },
];

export function pobierzZdjecie(id: string) {
    return zdjecia.find((z) => z.id === id);
}
