"use client";

import { useSyncExternalStore } from "react";
import { countdownLabel, daysUntil } from "@/lib/content/exam-target";
import { dayKey } from "@/lib/scoring/streak";

const subscribe = () => () => undefined;

/**
 * Sınava kalan gün.
 *
 * Sayfalar derleme anında üretildiği için "bugün" sunucuda bilinemez: oradan
 * yazılan sayı derleme gününe ait olurdu. Sunucu çıktısında yalnızca boşluk yer
 * tutar, değer tarayıcıda dolar.
 */
export function Countdown({ day }: { day: string }) {
	const today = useSyncExternalStore(
		subscribe,
		() => dayKey(new Date()),
		() => null,
	);
	return <>{today ? countdownLabel(daysUntil(day, today)) : "\u00a0"}</>;
}
