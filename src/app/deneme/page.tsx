import type { Metadata } from "next";
import { AccessGate } from "@/features/billing/access-gate";
import { ExamRunner } from "@/features/exam/exam-runner";
import { getPackageRefs } from "@/lib/content/package-refs";
import { getAllTopicRefs } from "@/lib/content/topic-refs";
import { contentRepository } from "@/lib/repositories/content.repository";

export const metadata: Metadata = { title: "Deneme Sınavları" };

/**
 * Deneme sınavı sayfası.
 *
 * Sorular sayfaya GÖMÜLMEZ; sınav başlatılınca paketteki statik dosyalardan
 * okunur (`lib/content/question-loader.ts`). Başladıktan sonra hepsi bellektedir,
 * soru geçişleri ağ beklemez.
 */
export default async function ExamPage() {
	const [manifest, topics, packages] = await Promise.all([
		contentRepository.getManifest(),
		getAllTopicRefs(),
		getPackageRefs(),
	]);

	const subjectNames = Object.fromEntries(
		manifest.subjects.map((subject) => [subject.id, subject.name]),
	);

	/*
	 * Deneme sınavı bütünüyle kilitlidir. Ücretsiz bir dilim tanımlanamaz:
	 * sınav havuzun tamamından çeker ve en küçük şablon 20 sorudur — ücretsiz
	 * kapsamın iki katı. Kilit faz makinesinin dışında, sayfa düzeyindedir.
	 */
	return (
		<AccessGate rule={{ kind: "exam" }}>
			<ExamRunner
				templates={manifest.examTemplates}
				packages={packages}
				subjectNames={subjectNames}
				topics={topics}
			/>
		</AccessGate>
	);
}
