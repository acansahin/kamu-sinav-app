"use client";

import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { useTargetPackage } from "@/components/hooks/use-target-package";
import { Button, ButtonLink } from "@/components/ui/button";
import { progressRepository } from "@/lib/repositories/progress.repository";
import type { PackageRef } from "@/types/ui";

/** Paket sayfasındaki seçim düğmesi. */
export function TargetPicker({
	packages,
	packageKey,
}: {
	packages: PackageRef[];
	packageKey: string;
}) {
	const target = useTargetPackage(packages);
	const [failed, setFailed] = useState(false);
	const selected = target?.key === packageKey;

	async function save(targetExam: string | undefined) {
		try {
			await progressRepository.saveSettings({ targetExam });
			setFailed(false);
		} catch {
			setFailed(true);
		}
	}

	return (
		<div>
			<div role="status">
				{selected && (
					<p className="mb-3 flex items-center gap-2 font-semibold text-correct">
						<CircleCheck aria-hidden size={18} />
						Bu sınava hazırlanıyorsun
					</p>
				)}
			</div>

			{selected ? (
				<div className="flex flex-col gap-3 sm:flex-row">
					<ButtonLink href="/konular" className="flex-1">
						Derslere git
					</ButtonLink>
					<Button
						variant="secondary"
						className="flex-1"
						onClick={() => void save(undefined)}
					>
						Seçimi kaldır
					</Button>
				</div>
			) : (
				<Button
					block
					disabled={target === undefined}
					onClick={() => void save(packageKey)}
				>
					Bu sınava hazırlanıyorum
				</Button>
			)}

			{failed && (
				<p role="alert" className="mt-3 text-sm text-wrong">
					Seçim kaydedilemedi. Cihazda depolama kapalı veya dolu olabilir.
				</p>
			)}
		</div>
	);
}
