import { Button } from "@/components/ui/button";
import { M0UxPrototype } from "@/prototype/m0-ux/M0UxPrototype";

function App() {
  if (window.location.pathname.startsWith("/prototype/m0-ux")) {
    return <M0UxPrototype />;
  }

  return (
    <div className="min-h-svh overflow-hidden bg-background text-foreground">
      <header className="mx-auto w-full max-w-7xl px-6 py-7 sm:px-10 sm:py-9">
        <div className="inline-flex items-center gap-3 rounded-full border border-primary/10 bg-white/60 py-2 pr-5 pl-2 shadow-xs">
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
          >
            Р
          </span>
          <span className="text-base font-semibold tracking-tight">Регистратура</span>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100svh-7.5rem)] w-full max-w-4xl flex-col items-center justify-center px-6 pt-8 pb-32 text-center sm:px-10 sm:pb-40">
        <p className="text-sm font-medium tracking-[0.12em] text-primary uppercase">
          Простая запись на встречи
        </p>
        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.08] font-semibold tracking-[-0.04em] text-balance sm:text-6xl">
          Встреча начинается с удобного времени
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground text-pretty sm:text-lg">
          Выберите свободный день и подходящий слот — запись на встречу займёт всего пару минут.
        </p>
        <Button
          type="button"
          size="lg"
          className="mt-9 h-12 rounded-full px-8 text-base font-semibold shadow-lg shadow-primary/15 hover:shadow-xl hover:shadow-primary/20"
        >
          Создать встречу
        </Button>
      </main>
    </div>
  );
}

export default App;
