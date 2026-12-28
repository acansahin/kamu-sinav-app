"use client";

import { ArrowRight } from "lucide-react";
import { useDeferredValue, useId, useState } from "react";
import { Card, CardLink } from "@/components/ui/card";
import { PackageStatusBadge } from "@/features/exam-target/package-status-badge";
import { formatExamDate, groupByInstitution } from "@/lib/content/exam-target";
import { routes } from "@/lib/routes";
import { foldForSearch, matchesAllTokens, tokenize } from "@/lib/search/normalize";
import type { PackageRef } from "@/types/ui";

/** Bu sayıdan az kurumda liste tek bakışta okunur, arama kutusu yer kaplar. */
const SEARCH_THRESHOLD = 6;

export function InstitutionList({ packages }: { packages: PackageRef[] }) {
	const [query, setQuery] = useState("");
	const tokens = tokenize(useDeferredValue(query));
	const inputId = useId();

	const groups = groupByInstitution(packages);
	const visible = groups.filter((group) =>
		matchesAllTokens(
			{
				haystack: foldForSearch(
					[
						group.institutionName,
						group.packages[0].institutionShortName,
						...group.packages.map((item) => item.titleName),
					].join(" "),
				),
			},
			tokens,
		),
	);

	return (
		<div>
			{groups.length >= SEARCH_THRESHOLD && (
				<div className="mb-6">
					<label htmlFor={inputId} className="block font-semibold">
						Kurum veya unvan ara
					</label>
					<input
						id={inputId}
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						autoComplete="off"
						className="mt-2 min-h-11 w-full rounded-lg border-2 border-line bg-surface-raised px-3 text-base"
					/>
				</div>
			)}

			<div aria-live="polite">
				{visible.length === 0 ? (
					<Card>
						<p className="font-semibold">Bu kurum veya unvan henüz listede yok</p>
						<p className="mt-1 text-sm text-fg-muted">
							Ortak dersleri Konular sayfasından çalışmaya başlayabilirsin.
						</p>
					</Card>
				) : (
					<ul className="space-y-3">
						{visible.map((group) => (
							<li key={group.examId}>
								<CardLink
									href={routes.institutionExam(group.examId)}
									className="flex items-center gap-3"
								>
									<div className="min-w-0 flex-1">
										<h2 className="font-bold">{group.institutionName}</h2>
										<p className="mt-1 text-sm text-fg-muted">
											Yazılı sınav {formatExamDate(group.writtenExamDate)} ·{" "}
											{group.packages.map((item) => item.titleName).join(", ")}
										</p>
										<div className="mt-3">
											{/* Paketler yayın durumuna göre sıralı gelir: ilki en hazır olanıdır. */}
											<PackageStatusBadge status={group.packages[0].status} />
										</div>
									</div>
									<ArrowRight
										aria-hidden
										size={18}
										className="shrink-0 text-fg-subtle"
									/>
								</CardLink>
							</li>
						))}
					</ul>
				)}
			</div>
		</div>
	);
}
