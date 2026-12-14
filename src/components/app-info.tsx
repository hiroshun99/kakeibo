import { Info } from "lucide-react";
import { householdTimeZone } from "@/lib/kakeibo/dates";
import type { Currency } from "@/lib/kakeibo/types";
import { useI18n } from "./locale";

declare const __APP_RELEASE__: {
  builtAt: string;
  version: string | null;
  ja: string;
  en: string;
};

export function AppInfo({ currency }: { currency: Currency }) {
  const { locale, t } = useI18n();
  const release = __APP_RELEASE__;
  const timestamp = new Intl.DateTimeFormat("ja-JP", {
    timeZone: householdTimeZone(currency),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(release.builtAt));

  return (
    <section
      aria-labelledby="app-info"
      className="mt-4 rounded-xl bg-surface p-4 text-sm shadow-[var(--shadow-border)]"
    >
      <h2 id="app-info" className="flex items-center gap-2 font-semibold">
        <Info size={16} className="text-accent" aria-hidden="true" />
        {t("appInfo")}
      </h2>
      <dl className="mt-3 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <dt className="text-muted">{t("appUpdated")}</dt>
          <dd>
            <time dateTime={release.builtAt} className="tabular-nums">
              {timestamp} {currency === "JPY" ? "JST" : "MYT"}
            </time>
          </dd>
        </div>
        {release.version && (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted">{t("appVersion")}</dt>
            <dd className="rounded-md bg-surface-2 px-2 py-0.5 font-mono">{release.version}</dd>
          </div>
        )}
        {release[locale] && (
          <div className="border-t border-border pt-3">
            <dt className="text-muted">{t("appChanges")}</dt>
            <dd className="mt-1 break-words leading-relaxed">{release[locale]}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
