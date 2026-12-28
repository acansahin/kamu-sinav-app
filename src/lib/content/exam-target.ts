import type { Route } from "next";
import { routes } from "@/lib/routes";
import type { PackageLesson, PackageRef, TopicRef } from "@/types/ui";

/**
 * Seçili sınava göre kapsam ve geri sayım — saf mantık.
 *
 * Seçim bir SÜZGEÇ değil önceliktir: sınavda çıkmayan dersler gizlenmez,
 * arkaya alınır. Kullanıcı yanlış unvanı seçtiyse içeriğin kaybolduğunu
 * sanmamalı.
 */

/** İki "2027-02-27" biçimli gün arasındaki fark; geçmiş tarih eksi döner. */
export function daysUntil(targetDay: string, today: string): number {
	// UTC'ye sabitlenir: yerel gece yarıları arasında yaz saati geçişi varsa
	// fark 24 saatin katı olmaz ve gün sayısı bir kayar.
	const toUtc = (key: string) => {
		const [year, month, day] = key.split("-").map(Number);
		return Date.UTC(year, month - 1, day);
	};
	return Math.round((toUtc(targetDay) - toUtc(today)) / 86_400_000);
}

export function countdownLabel(days: number): string {
	if (days > 0) return `Yazılı sınava ${days} gün kaldı`;
	if (days === 0) return "Yazılı sınav bugün";
	return "Yazılı sınav yapıldı";
}

const EXAM_DATE_FORMAT = new Intl.DateTimeFormat("tr-TR", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC",
});

/** "2027-02-27" → "27 Şubat 2027" */
export function formatExamDate(day: string): string {
	return EXAM_DATE_FORMAT.format(new Date(`${day}T00:00:00Z`));
}

/** Paketi kaldırılmış bir seçim "seçilmemiş" sayılır. */
export function findPackage(
	packages: readonly PackageRef[],
	key: string | undefined,
): PackageRef | null {
	return packages.find((item) => item.key === key) ?? null;
}

export function countReadyLessons(target: PackageRef): number {
	return target.lessons.filter((lesson) => lesson.ready).length;
}

export interface LessonGroups<T> {
	/** Sınavın dersleri, ilandaki sırayla. İçeriği hazır olmayan derste `subject` null. */
	inExam: { lesson: PackageLesson; subject: T | null }[];
	others: T[];
}

export function groupByLesson<T extends { id: string }>(
	subjects: readonly T[],
	target: PackageRef,
): LessonGroups<T> {
	const byId = new Map(subjects.map((subject) => [subject.id, subject]));
	// Yalnızca birkaç konusu sınavda olan ders ötekilerde de durur; yoksa kalan
	// konularına bu listeden ulaşılamazdı.
	const covered = new Set(
		target.lessons
			.filter((lesson) => !lesson.topicIds)
			.map((lesson) => lesson.subjectId),
	);

	return {
		inExam: target.lessons.map((lesson) => ({
			lesson,
			subject: lesson.ready ? (byId.get(lesson.subjectId) ?? null) : null,
		})),
		others: subjects.filter((subject) => !covered.has(subject.id)),
	};
}

/**
 * Dersin sınavda tek bir konusu varsa o konunun slug'ı. "Ortak Mevzuat" gibi
 * derslerde her konu ilanda ayrı bir ders sayılır ve bağlantı oraya gitmelidir.
 */
export function singleTopicSlug(lesson: PackageLesson): string | null {
	if (lesson.topicIds?.length !== 1) return null;
	return lesson.topicIds[0].slice(lesson.subjectId.length + 1);
}

/** Dersin çalışma sayfası: tek konusu soruluyorsa konu, değilse ders. */
export function lessonRoute(lesson: PackageLesson): Route {
	const slug = singleTopicSlug(lesson);
	return slug
		? routes.topic(lesson.subjectId, slug)
		: routes.subject(lesson.subjectId);
}

/** Seçili sınavın kapsadığı konular; hiçbiri hazır değilse bütün liste. */
export function topicsForTarget(
	topics: readonly TopicRef[],
	target: PackageRef | null,
): TopicRef[] {
	if (!target) return [...topics];

	const inScope = topics.filter((topic) =>
		target.lessons.some(
			(lesson) =>
				lesson.subjectId === topic.subjectId &&
				(!lesson.topicIds || lesson.topicIds.includes(topic.topicId)),
		),
	);
	return inScope.length > 0 ? inScope : [...topics];
}

export interface InstitutionGroup {
	examId: string;
	institutionName: string;
	writtenExamDate: string;
	packages: PackageRef[];
}

/** Paketleri kurum sınavına göre toplar; gelen sıra korunur. */
export function groupByInstitution(
	packages: readonly PackageRef[],
): InstitutionGroup[] {
	const groups = new Map<string, InstitutionGroup>();
	for (const item of packages) {
		const group = groups.get(item.examId) ?? {
			examId: item.examId,
			institutionName: item.institutionName,
			writtenExamDate: item.writtenExamDate,
			packages: [],
		};
		group.packages.push(item);
		groups.set(item.examId, group);
	}
	return [...groups.values()];
}
