import type { DistributionSlice, Question } from "@/types/content";
import type { TopicRef } from "@/types/ui";

/**
 * Yayımlanmış soruları çalışma anında okur (`public/content/questions/**`).
 *
 * Deneme sayfası havuzun tamamını HTML'e gömüyordu ve boyut soru sayısıyla
 * doğru orantılı büyüyordu: 2.275 soruda 3,1 MB. Dosyalar zaten pakettedir;
 * Android'de yerel, tarayıcıda ilk okumadan sonra service worker önbelleğinden
 * gelir ve "tümünü indir" listesine dâhildir
 * (`scripts/build-precache-manifest.ts`).
 */

/** Dilimlerin kapsadığı, sorusu olan konular. */
export function topicsForSlices(
	topics: readonly TopicRef[],
	slices: readonly DistributionSlice[],
): TopicRef[] {
	return topics.filter(
		(topic) =>
			topic.questionCount > 0 &&
			slices.some(
				(slice) =>
					slice.subjectId === topic.subjectId &&
					(!slice.topicIds || slice.topicIds.includes(topic.topicId)),
			),
	);
}

/** `<Link>`ten farklı olarak `fetch` basePath'i kendiliğinden eklemez. */
function questionUrl(topic: TopicRef): string {
	const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
	return `${base}/content/questions/${topic.subjectId}/${topic.topicSlug}.json`;
}

/**
 * Konuların sorularını birlikte okur. Tek dosya bile gelmezse HATA verir: eksik
 * havuzla kurulan sınavın dağılımı sessizce yanlış olurdu.
 */
export async function loadQuestions(
	topics: readonly TopicRef[],
): Promise<Question[]> {
	const perTopic = await Promise.all(
		topics.map(async (topic) => {
			const response = await fetch(questionUrl(topic));
			if (!response.ok) {
				throw new Error(`Sorular okunamadı: ${topic.topicId} (${response.status})`);
			}
			return (await response.json()) as Question[];
		}),
	);
	return perTopic.flat();
}
