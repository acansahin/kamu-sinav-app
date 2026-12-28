import { ListChecks } from "lucide-react";
import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { TopicTestList } from "@/features/exam-target/topic-test-list";
import { getPackageRefs } from "@/lib/content/package-refs";
import { contentRepository } from "@/lib/repositories/content.repository";
import { TEST_SIZE, planSizes } from "@/lib/selector/test-sets";

export const metadata: Metadata = { title: "Testler" };

export default async function TestsPage() {
	const [subjects, packages] = await Promise.all([
		contentRepository.getSubjects(),
		getPackageRefs(),
	]);
	const withQuestions = subjects.filter((s) => s.questionCount > 0);

	return (
		<div>
			<h1 className="mb-1 text-2xl font-bold">Testler</h1>
			<p className="mb-6 text-fg-muted">
				Konu seç, numaralı testlerden birini aç ve çözmeye başla. Her test{" "}
				{TEST_SIZE} sorudur, kolaydan uzmana dört seviyeyi birlikte içerir; her
				sorunun açıklaması ve dayanağı (sayısal mantıkta çözümü) gösterilir.
			</p>

			{withQuestions.length === 0 ? (
				<Card className="text-center">
					<ListChecks aria-hidden size={28} className="mx-auto text-fg-subtle" />
					<p className="mt-3 font-semibold">Henüz test hazır değil</p>
					<p className="mt-1 text-sm text-fg-muted">
						Soru havuzu hazırlanıyor. Bu arada konu özetlerini okuyabilirsin.
					</p>
				</Card>
			) : (
				<TopicTestList
					packages={packages}
					subjects={withQuestions.map((subject) => ({
						id: subject.id,
						name: subject.name,
						topics: subject.topics
							.filter((topic) => topic.questionCount > 0)
							.map((topic) => ({
								id: topic.id,
								slug: topic.slug,
								name: topic.name,
								testCount: planSizes(topic.questionCount).length,
								questionCount: topic.questionCount,
							})),
					}))}
				/>
			)}
		</div>
	);
}
