import type { Metadata } from "next";
import { SubjectCards } from "@/features/exam-target/subject-cards";
import { BookmarkedTopics } from "@/features/study/bookmarked-topics";
import { getPackageRefs } from "@/lib/content/package-refs";
import { getAllTopicRefs } from "@/lib/content/topic-refs";
import { contentRepository } from "@/lib/repositories/content.repository";

export const metadata: Metadata = { title: "Konu Özetleri" };

export default async function SubjectsPage() {
	const [subjects, topics, packages] = await Promise.all([
		contentRepository.getSubjects(),
		getAllTopicRefs(),
		getPackageRefs(),
	]);

	return (
		<div>
			<h1 className="mb-1 text-2xl font-bold">Konu Özetleri</h1>
			<p className="mb-6 text-fg-muted">
				Ortak konular tüm kurumların görevde yükselme ve unvan değişikliği
				sınavlarında geçerlidir; alan bilgisi dersleri yalnızca ilgili kurumların
				sınavlarında çıkar.
			</p>

			{/* Yer imi yoksa hiç render edilmez */}
			<BookmarkedTopics topics={topics} />

			<SubjectCards
				packages={packages}
				subjects={subjects.map((subject) => ({
					id: subject.id,
					name: subject.name,
					description: subject.description,
					topicCount: subject.topics.length,
					readySummaries: subject.topics.filter((t) => t.hasSummary).length,
					questionCount: subject.questionCount,
					topics: subject.topics.map(({ slug, questionCount }) => ({
						slug,
						questionCount,
					})),
				}))}
			/>
		</div>
	);
}
