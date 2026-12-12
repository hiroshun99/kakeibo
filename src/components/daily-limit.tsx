import type { Currency } from "@/lib/kakeibo/types";
import { useI18n } from "./locale";
import { MoneyField } from "./money-field";

export function DailyLimit({
  currency,
  value,
  onChange,
}: {
  currency: Currency;
  value: number | null;
  onChange: (n: number | null) => void;
}) {
  const { locale, t } = useI18n();
  const ja = locale === "ja";
  return (
    <fieldset className="space-y-3 rounded-lg bg-bg p-3">
      <legend className="text-sm font-medium">{t("todayAllowance")}</legend>
      <div className="flex gap-4 text-sm">
        {[true, false].map((auto) => (
          <label key={String(auto)} className="flex min-h-9 items-center gap-2">
            <input
              type="radio"
              name="daily-mode"
              checked={(value === null) === auto}
              onChange={() => onChange(auto ? null : 0)}
            />
            {auto ? (ja ? "自動計算" : "Automatic") : ja ? "金額を指定" : "Set daily limit"}
          </label>
        ))}
      </div>
      {value !== null && (
        <MoneyField
          id="daily-limit"
          currency={currency}
          label={ja ? "1日あたりの上限" : "Daily limit"}
          minor={value}
          onMinor={onChange}
        />
      )}
      <p className="text-xs leading-relaxed text-muted">
        {value === null
          ? t("paceHint")
          : ja
            ? "毎日この金額から始まり、今日の支出を引きます。住居・保険・貯蓄は除きます。"
            : "Resets daily. Spending excludes housing, insurance and savings."}
      </p>
    </fieldset>
  );
}
