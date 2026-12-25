export function TaskPreview() {
  return (
    <aside
      aria-hidden="true"
      className="hidden flex-col items-center justify-center overflow-hidden rounded-3xl bg-linear-to-br from-indigo-100 via-violet-100 to-blue-200 px-10 py-16 lg:flex"
    >
      <div className="relative w-full max-w-md">
        <div className="-rotate-3 rounded-2xl border border-white bg-white/85 p-6 shadow-xl shadow-indigo-900/10">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-500">WEB-24</span>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-700">В работе</span>
          </div>
          <p className="mt-4 text-xl font-semibold">Обновить главную страницу</p>
          <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
            <span>Подзадачи</span>
            <span>3 из 4</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-100">
            <div className="h-full w-3/4 rounded-full bg-indigo-500" />
          </div>
        </div>

        <div className="relative -mt-2 ml-auto flex w-fit rotate-3 items-center gap-3 rounded-2xl bg-white p-4 pr-7 shadow-xl shadow-indigo-900/15">
          <span className="grid size-10 place-items-center rounded-full bg-emerald-100 text-xl text-emerald-700">✓</span>
          <div>
            <p className="text-xs font-medium text-slate-500">Готово</p>
            <p className="font-semibold">Согласовать макет</p>
          </div>
        </div>
      </div>

      <p className="mt-16 text-center text-3xl font-bold tracking-tight text-indigo-950">
        От идеи до результата
      </p>
      <p className="mt-3 text-center text-indigo-950/70">
        Задачи, сроки и команда в одном месте.
      </p>
    </aside>
  );
}
