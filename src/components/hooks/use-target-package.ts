"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { findPackage } from "@/lib/content/exam-target";
import { progressRepository } from "@/lib/repositories/progress.repository";
import type { PackageRef } from "@/types/ui";

/**
 * Seçili unvan paketi: `undefined` okunuyor, `null` seçim yok.
 *
 * Okuma hatası `null` sayılır. `useLiveQuery` hatada `undefined` döner; hata
 * burada yakalanmazsa veritabanı açılamayan cihazda ekranlar sonsuza dek
 * "okunuyor" hâlinde kalırdı.
 */
export function useTargetPackage(
	packages: readonly PackageRef[],
): PackageRef | null | undefined {
	return useLiveQuery(
		async () => {
			try {
				const { targetExam } = await progressRepository.getSettings();
				return findPackage(packages, targetExam);
			} catch {
				return null;
			}
		},
		[packages],
		undefined,
	);
}
