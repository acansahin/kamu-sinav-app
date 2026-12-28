"use client";

import { ArrowRight, CalendarDays, Landmark } from "lucide-react";
import { useTargetPackage } from "@/components/hooks/use-target-package";
import { Card, CardLink } from "@/components/ui/card";
import { Countdown } from "@/features/exam-target/countdown";
import { formatExamDate } from "@/lib/content/exam-target";
import { routes } from "@/lib/routes";
import type { PackageRef } from "@/types/ui";

/** Ana sayfa: sınav seçilmemişse çağrı, seçilmişse kurum, unvan ve geri sayım. */
export function TargetExamCard({ packages }: { packages: PackageRef[] }) {
	const target = useTargetPackage(packages);

	if (target === undefined) {
		return (
			<Card elevation="duz" className="h-24 animate-pulse bg-surface-sunken" />
		);
	}

	return (
		<CardLink
			href={
				target ? routes.titlePackage(target.examId, target.titleId) : "/sinavlar"
			}
			className="flex items-center gap-4"
		>
			<span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
				{target ? (
					<CalendarDays aria-hidden size={22} />
				) : (
					<Landmark aria-hidden size={22} />
				)}
			</span>
			<div className="min-w-0 flex-1">
				{target ? (
					<>
						<h2 className="font-bold">
							<Countdown day={target.writtenExamDate} />
						</h2>
						<p className="mt-1 text-sm text-fg-muted">
							{target.institutionShortName} · {target.titleName} ·{" "}
							{formatExamDate(target.writtenExamDate)}
						</p>
					</>
				) : (
					<>
						<h2 className="font-bold">Hangi sınava hazırlanıyorsun?</h2>
						<p className="mt-1 text-sm text-fg-muted">
							Kurumunu ve unvanını seç; sınavında çıkan dersler öne gelsin.
						</p>
					</>
				)}
			</div>
			<ArrowRight aria-hidden size={18} className="shrink-0 text-fg-subtle" />
		</CardLink>
	);
}
