import "server-only";
import { toExamTemplate } from "@/lib/content/exam-packages";
import { contentRepository } from "@/lib/repositories/content.repository";
import type { DistributionSlice } from "@/types/content";
import type { PackageRef } from "@/types/ui";

/**
 * Bütün unvan paketlerini istemciye geçirilebilir düz bir listeye indirger.
 * Yayında olanlar önce, sonra sınav tarihi yakın olanlar gelir.
 */
export async function getPackageRefs(): Promise<PackageRef[]> {
	const { institutionExams, subjects } = await contentRepository.getManifest();
	const topicsWithQuestions = subjects.flatMap((subject) =>
		subject.topics
			.filter((topic) => topic.questionCount > 0)
			.map((topic) => ({ subjectId: subject.id, topicId: topic.id })),
	);
	// Konu sınırı olan ders ancak saydığı konuların HEPSİ yazıldıysa hazırdır.
	const isReady = ({ subjectId, topicIds }: DistributionSlice) => {
		const written = topicsWithQuestions
			.filter((topic) => topic.subjectId === subjectId)
			.map((topic) => topic.topicId);
		return topicIds
			? topicIds.every((id) => written.includes(id))
			: written.length > 0;
	};

	return institutionExams
		.flatMap((exam) =>
			exam.titles.map(
				(title): PackageRef => ({
					key: `${exam.id}/${title.id}`,
					examId: exam.id,
					titleId: title.id,
					titleName: title.name,
					institutionName: exam.institution.name,
					institutionShortName: exam.institution.shortName,
					writtenExamDate: exam.writtenExamDate,
					status: title.status,
					lessons: title.distribution.map((slice) => ({
						...slice,
						ready: isReady(slice),
					})),
					template: toExamTemplate(exam, title),
				}),
			),
		)
		.sort(
			(a, b) =>
				Number(b.status === "published") - Number(a.status === "published") ||
				a.writtenExamDate.localeCompare(b.writtenExamDate),
		);
}
