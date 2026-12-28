"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { useTargetPackage } from "@/components/hooks/use-target-package";
import { Badge } from "@/components/ui/badge";
import { Card, SectionHeading } from "@/components/ui/card";
import { groupByLesson } from "@/lib/content/exam-target";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import type { PackageLesson, PackageRef } from "@/types/ui";

/**
 * Ders listesini seçili sınava göre iki öbeğe ayırır; Konular ve Testler
 * sayfaları yalnızca tek dersin nasıl çizildiğini verir.
 *
 * Seçim okunana kadar (ve seçim yoksa) düz liste gösterilir: statik HTML'deki
 * görünüm budur ve seçim yapmayan kullanıcı hiç iskelet görmez.
 */
export function LessonGroups<T extends { id: string; name: string }>({
	packages,
	subjects,
	listClassName,
	renderSubject,
}: {
	packages: PackageRef[];
	subjects: T[];
	listClassName: string;
	renderSubject: (subject: T, lesson?: PackageLesson) => ReactNode;
}) {
	const target = useTargetPackage(packages);

	if (!target) {
		return (
			<ul className={listClassName}>
				{subjects.map((subject) => (
					<li key={subject.id}>{renderSubject(subject)}</li>
				))}
			</ul>
		);
	}

	const { inExam, others } = groupByLesson(subjects, target);
	const missing = inExam.filter((entry) => entry.subject === null);

	return (
		<div className="space-y-8">
			<section>
				<SectionHeading
					action={
						<Link
							href={routes.titlePackage(target.examId, target.titleId)}
							className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-brand underline"
						>
							Sınavı gör
						</Link>
					}
				>
					{target.institutionShortName} {target.titleName} dersleri
				</SectionHeading>
				<ul className={listClassName}>
					{inExam.map(({ lesson, subject }, index) => (
						<Fragment key={`${lesson.subjectId}-${index}`}>
							{subject && <li>{renderSubject(subject, lesson)}</li>}
						</Fragment>
					))}
				</ul>

				{missing.length > 0 && (
					<Card elevation="duz" className="mt-4">
						<h3 className="font-semibold">Hazırlanan dersler</h3>
						<ul className="mt-2 space-y-1 text-sm text-fg-muted">
							{missing.map(({ lesson }) => (
								<li key={lesson.label}>
									{lesson.label} · sınavda {lesson.count} soru
								</li>
							))}
						</ul>
					</Card>
				)}
			</section>

			{others.length > 0 && (
				<details>
					<summary className="flex min-h-11 cursor-pointer items-center text-xl font-bold">
						Diğer dersler ({others.length})
					</summary>
					<ul className={cn(listClassName, "mt-3")}>
						{others.map((subject) => (
							<li key={subject.id}>{renderSubject(subject)}</li>
						))}
					</ul>
				</details>
			)}
		</div>
	);
}

export function LessonCountBadge({ lesson }: { lesson?: PackageLesson }) {
	if (!lesson) return null;
	return <Badge tone="brand">Sınavda {lesson.count} soru</Badge>;
}
