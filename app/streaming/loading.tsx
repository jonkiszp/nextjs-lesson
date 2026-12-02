// loading.tsx – pokazywany OD RAZU, dopóki page.tsx czeka na swoje dane (tu: 1 s).
// Next sam owija stronę w <Suspense fallback={<Loading />}>.
export default function Loading() {
    return (
        <main style={{ padding: 20 }}>
            <div className="animate-pulse h-8 w-64 bg-gray-200 rounded" />
            <p className="text-sm text-gray-500 mt-2">Ładowanie całej strony… (loading.tsx)</p>
        </main>
    );
}
