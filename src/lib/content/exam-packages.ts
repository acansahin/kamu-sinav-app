import type {
	CompiledSubject,
	DistributionSlice,
	InstitutionExam,
	MockExamTemplate,
	TitlePackage,
} from "@/types/content";

/**
 * Unvan paketi kuralları — saf mantık.
 *
 * Paket SORU TAŞIMAZ: ortak havuzdaki derslere başvurur (657 soruları bir kez
 * yazılır, her paket onları gösterir). Bu yüzden asıl risk şema hatası değil,
 * paketin işaret ettiği içeriğin var olmaması ya da yetmemesidir — ve bu ancak
 * paket satıldıktan sonra, denemesi eksik açılan kullanıcıda görülürdü.
 *
 * `scripts/build-content.ts` bu kuralları derleme kapısı olarak uygular.
 */

/**
 * Yayındaki pakette bir dersin havuzu, sınavdaki kontenjanının en az bu katı
 * olmalıdır. Daha azında arka arkaya iki deneme aynı soruları gösterir.
 */
export const MIN_POOL_RATIO = 5;

export interface PackageIssue {
	/** `error` build'i kırar, `warning` yalnızca raporlanır. */
	severity: "error" | "warning";
	where: string;
	message: string;
}

/** Dilimin çekebileceği yayımlanmış soru sayısı. */
function availableFor(slice: DistributionSlice, subject: CompiledSubject): number {
	const { topicIds } = slice;
	if (!topicIds) return subject.questionCount;
	return subject.topics
		.filter((topic) => topicIds.includes(topic.id))
		.reduce((sum, topic) => sum + topic.questionCount, 0);
}

/**
 * Paketin kendi içindeki ve havuza karşı ihlalleri, düz cümleler hâlinde.
 * Ağırlığa burada karar verilmez; onu paketin yayın durumu belirler.
 */
function findViolations(
	exam: InstitutionExam,
	title: TitlePackage,
	subjects: ReadonlyMap<string, CompiledSubject>,
): string[] {
	const found: string[] = [];

	const total = title.distribution.reduce((sum, slice) => sum + slice.count, 0);
	if (total !== title.questionCount) {
		found.push(
			`dağılım toplamı ${total}, questionCount ${title.questionCount} ile uyuşmuyor`,
		);
	}

	if (exam.source.distributionStatus !== "official") {
		found.push("konu dağılımı resmî ilanla doğrulanmadı");
	}

	const missing: string[] = [];
	/** Ders → o derste kapsanan konular; `null` dersin tamamı demektir. */
	const covered = new Map<string, Set<string> | null>();

	for (const slice of title.distribution) {
		const previous = covered.get(slice.subjectId);
		const overlaps =
			covered.has(slice.subjectId) &&
			(!previous || !slice.topicIds || slice.topicIds.some((id) => previous.has(id)));
		if (overlaps) {
			found.push(
				`${slice.subjectId} dersinin aynı konuları iki dilimde sayılıyor — tek dilimde toplayın`,
			);
		}
		covered.set(
			slice.subjectId,
			slice.topicIds && previous !== null
				? new Set([...(previous ?? []), ...slice.topicIds])
				: null,
		);

		const subject = subjects.get(slice.subjectId);
		if (!subject) {
			missing.push(slice.subjectId);
			continue;
		}

		const known = new Set(subject.topics.map((topic) => topic.id));
		const unknown = (slice.topicIds ?? []).filter((id) => !known.has(id));
		if (unknown.length > 0) {
			found.push(`bilinmeyen topicId: ${unknown.join(", ")}`);
			continue;
		}

		const available = availableFor(slice, subject);
		const required = slice.count * MIN_POOL_RATIO;
		if (available < required) {
			found.push(
				`${slice.subjectId}: ${available} soru var, en az ${required} gerekli (sınavda ${slice.count})`,
			);
		}
	}

	if (missing.length > 0) {
		found.push(`içerikte olmayan dersler: ${missing.join(", ")}`);
	}
	return found;
}

/**
 * Bütün paketleri denetler.
 *
 * Hazırlanan pakette eksik içerik beklenen hâldir ve uyarıdır; yayındaki pakette
 * aynı eksik hatadır. Kimlik çakışması ise HER durumda hatadır: Play ürün kimliği
 * bir kez açıldıktan sonra değiştirilemez ve iki unvanın aynı kimliği taşıması,
 * birini satın alana ötekini de açardı.
 */
export function checkExamPackages(
	exams: readonly InstitutionExam[],
	subjects: readonly CompiledSubject[],
): PackageIssue[] {
	const issues: PackageIssue[] = [];
	const subjectsById = new Map(subjects.map((subject) => [subject.id, subject]));
	const examIds = new Set<string>();
	const productOwners = new Map<string, string>();

	for (const exam of exams) {
		if (examIds.has(exam.id)) {
			issues.push({
				severity: "error",
				where: exam.id,
				message: "yinelenen sınav kimliği",
			});
		}
		examIds.add(exam.id);

		const titleIds = new Set<string>();
		for (const title of exam.titles) {
			const where = `${exam.id}/${title.id}`;

			if (titleIds.has(title.id)) {
				issues.push({ severity: "error", where, message: "yinelenen unvan kimliği" });
			}
			titleIds.add(title.id);

			const owner = productOwners.get(title.productId);
			if (owner) {
				issues.push({
					severity: "error",
					where,
					message: `ürün kimliği "${title.productId}" zaten ${owner} paketinde kullanılıyor`,
				});
			} else {
				productOwners.set(title.productId, where);
			}

			const severity = title.status === "published" ? "error" : "warning";
			for (const message of findViolations(exam, title, subjectsById)) {
				issues.push({ severity, where, message });
			}
		}
	}
	return issues;
}

/**
 * Unvan paketini deneme şablonuna çevirir; deneme motoru paketi ayrıca tanımaz.
 *
 * Kimlik sınavı da içerir: şablon kimliği `ExamSession` satırına yazılır ve iki
 * kurumun "memur" denemesi geçmişte birbirine karışmamalıdır.
 */
export function toExamTemplate(
	exam: InstitutionExam,
	title: TitlePackage,
): MockExamTemplate {
	return {
		id: `${exam.id}/${title.id}`,
		name: `${exam.institution.shortName} · ${title.name}`,
		examKind: title.examKind,
		questionCount: title.questionCount,
		durationSeconds: title.durationSeconds,
		passingScore: title.passingScore,
		negativeMarking: false,
		distribution: title.distribution,
	};
}
