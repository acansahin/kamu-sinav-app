"use client";

import { useTargetPackage } from "@/components/hooks/use-target-package";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatExamDate } from "@/lib/content/exam-target";
import { progressRepository } from "@/lib/repositories/progress.repository";
import type { PackageRef } from "@/types/ui";

/** Ayarlar: seçili sınavı gösterir, değiştirir veya kaldırır. */
export function TargetExamSetting({ packages }: { packages: PackageRef[] }) {
	const target = useTargetPackage(packages);

	return (
		<Card>
			<h2 className="mb-1 text-lg font-bold">Hazırlandığın sınav</h2>
			<p className="text-sm text-fg-muted">
				{target
					? `${target.institutionName} · ${target.titleName} · ${formatExamDate(target.writtenExamDate)}`
					: "Sınavını seçersen o sınavda çıkan dersler öne gelir."}
			</p>
			<div className="mt-3 flex flex-col gap-3 sm:flex-row">
				<ButtonLink href="/sinavlar" variant="secondary" className="flex-1">
					{target ? "Sınavı değiştir" : "Sınavını seç"}
				</ButtonLink>
				{target && (
					<Button
						variant="ghost"
						className="flex-1"
						onClick={() =>
							void progressRepository.saveSettings({ targetExam: undefined })
						}
					>
						Seçimi kaldır
					</Button>
				)}
			</div>
		</Card>
	);
}
