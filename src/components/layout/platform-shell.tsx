import { BottomNav } from "./bottom-nav";
import { Rail } from "./rail";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/**
 * Responsive app frame:
 *  - ≥1280px: dark charcoal frame + sidebar, light rounded content shell (Reference B)
 *  - 768–1279px: light canvas + icon rail (Reference A)
 *  - <768px: floating circular bottom navigation (Reference C)
 */
export function PlatformShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-paper text-paper-ink xl:bg-charcoal xl:p-3">
      <a
        href="#main"
        className="sr-only z-50 rounded-pill bg-paper px-4 py-2 font-semibold text-paper-ink shadow-editorial focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh xl:min-h-[calc(100dvh-1.5rem)] xl:gap-3">
        <Sidebar />
        <Rail />
        <div className="flex min-w-0 flex-1 flex-col bg-paper xl:rounded-shell">
          <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-gutter pt-5 pb-32 md:pt-7 md:pb-10 xl:pt-6">
            <Topbar />
            <main
              id="main"
              className="flex min-w-0 flex-1 flex-col gap-6 focus:outline-none"
              tabIndex={-1}
            >
              {children}
            </main>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
