import { describe, expect, it } from "vitest";
import {
	MIN_POOL_RATIO,
	checkExamPackages,
	toExamTemplate,
} from "@/lib/content/exam-packages";
import { buildExam } from "@/lib/selector/exam-selector";
import {
	type CompiledSubject,
	type InstitutionExam,
	type Question,
	type TitlePackage,
	institutionExamSchema,
} from "@/types/content";

function subject(id: string, topicCounts: Record<string, number>): CompiledSubject {
	const topics = Object.entries(topicCounts).map(([slug, questionCount], order) => ({
		id: `${id}/${slug}`,
		slug,
		name: slug,
		order,
		estimatedMinutes: 5,
		subjectId: id,
		questionCount,
		countsByDifficulty: { kolay: 0, orta: questionCount, zor: 0, uzman: 0 },
		hasSummary: true,
	}));
	return {
		id,
		name: id,
		shortName: id,
		description: "Test dersi açıklaması",
		scope: "ortak",
		basis: "mevzuat",
		order: 0,
		icon: "BookOpen",
		topics,
		questionCount: topics.reduce((sum, topic) => sum + topic.questionCount, 0),
	};
}

const SUBJECTS = [
	subject("657-dmk", { disiplin: 30, izinler: 30 }),
	subject("anayasa", { "genel-esaslar": 10, yargi: 40 }),
];

function title(patch: Partial<TitlePackage> = {}): TitlePackage {
	return {
		id: "memur",
		name: "Memur",
		productId: "paket_test_memur_2027",
		status: "published",
		examKind: "gorevde-yukselme",
		questionCount: 10,
		durationSeconds: 900,
		passingScore: 60,
		distribution: [
			{ subjectId: "657-dmk", label: "657 sayılı Kanun", count: 6 },
			{ subjectId: "anayasa", label: "Anayasa", count: 4 },
		],
		...patch,
	};
}

function exam(
	titles: TitlePackage[],
	patch: Partial<InstitutionExam> = {},
): InstitutionExam {
	return {
		id: "test-2027",
		institution: { id: "test", name: "Test Bakanlığı", shortName: "TB" },
		writtenExamDate: "2027-02-27",
		source: {
			url: "https://example.gov.tr/duyuru",
			distributionStatus: "official",
			verifiedAt: "2026-12-28",
		},
		titles,
		...patch,
	};
}

const messages = (exams: InstitutionExam[]) =>
	checkExamPackages(exams, SUBJECTS).map((i) => `${i.severity}: ${i.message}`);

describe("checkExamPackages", () => {
	it("eksiksiz yayındaki pakette sorun bulmaz", () => {
		expect(messages([exam([title()])])).toEqual([]);
	});

	it("resmî ilanla doğrulanmamış dağılımın yayımlanmasını engeller", () => {
		const e = exam([title()]);
		e.source.distributionStatus = "secondary";
		expect(messages([e])).toEqual([
			"error: konu dağılımı resmî ilanla doğrulanmadı",
		]);
	});

	it("dağılım toplamı soru sayısını tutmazsa hata verir", () => {
		expect(messages([exam([title({ questionCount: 11 })])])[0]).toMatch(
			/^error: dağılım toplamı 10, questionCount 11/,
		);
	});

	it("içerikte olmayan ders yayında hata, hazırlıkta uyarıdır", () => {
		const distribution = [
			{ subjectId: "harcirah", label: "Harcırah Kanunu", count: 10 },
		];
		expect(messages([exam([title({ distribution })])])).toEqual([
			"error: içerikte olmayan dersler: harcirah",
		]);
		expect(
			messages([exam([title({ distribution, status: "preparing" })])]),
		).toEqual(["warning: içerikte olmayan dersler: harcirah"]);
	});

	it("havuz kontenjanın gereken katına ulaşmazsa hata verir, tam sınırda vermez", () => {
		// anayasa/genel-esaslar 10 soru: 2 × 5 tam yeter, 3 × 5 yetmez.
		const withCount = (count: number) =>
			exam([
				title({
					questionCount: count,
					distribution: [
						{
							subjectId: "anayasa",
							label: "Anayasa",
							count,
							topicIds: ["anayasa/genel-esaslar"],
						},
					],
				}),
			]);
		expect(MIN_POOL_RATIO).toBe(5);
		expect(messages([withCount(2)])).toEqual([]);
		expect(messages([withCount(3)])).toEqual([
			"error: anayasa: 10 soru var, en az 15 gerekli (sınavda 3)",
		]);
	});

	it("bilinmeyen konuyu yakalar", () => {
		const distribution = [
			{
				subjectId: "anayasa",
				label: "Anayasa",
				count: 10,
				topicIds: ["anayasa/yok"],
			},
		];
		expect(messages([exam([title({ distribution })])])).toEqual([
			"error: bilinmeyen topicId: anayasa/yok",
		]);
	});

	it("aynı konuları iki kez sayan dilimleri yakalar, ayrık konulara izin verir", () => {
		const slice = (topicIds?: string[]) => ({
			subjectId: "657-dmk",
			label: "657 sayılı Kanun",
			count: 5,
			topicIds,
		});
		const run = (a?: string[], b?: string[]) =>
			messages([exam([title({ distribution: [slice(a), slice(b)] })])]);

		expect(run(["657-dmk/disiplin"], ["657-dmk/izinler"])).toEqual([]);
		expect(run(["657-dmk/disiplin"], ["657-dmk/disiplin"])).toHaveLength(1);
		expect(run(undefined, ["657-dmk/izinler"])).toHaveLength(1);
		expect(run(["657-dmk/izinler"], undefined)).toHaveLength(1);
	});

	it("ürün kimliği çakışması hazırlık hâlinde bile hatadır", () => {
		const found = messages([
			exam([
				title({ status: "preparing" }),
				title({ id: "sef", name: "Şef", status: "preparing" }),
			]),
		]);
		expect(found).toEqual([
			'error: ürün kimliği "paket_test_memur_2027" zaten test-2027/memur paketinde kullanılıyor',
		]);
	});
});

describe("toExamTemplate", () => {
	it("yalnızca paketin saydığı konulardan soru çeken bir şablon üretir", () => {
		const pool: Question[] = ["genel-esaslar", "yargi"].flatMap((slug) =>
			Array.from({ length: 10 }, (_, i) => ({
				id: `${slug}-${i}`,
				subjectId: "anayasa",
				topicId: `anayasa/${slug}`,
				scope: "ortak" as const,
				difficulty: "orta" as const,
				stem: `Örnek soru kökü ${slug} ${i}`,
				options: ["A", "B", "C", "D", "E"],
				correctIndex: 0 as const,
				explanation: "Yeterince uzun bir test açıklaması.",
				source: {
					kind: "original" as const,
					origin: "test",
					license: "own-work" as const,
				},
				status: "published" as const,
				tags: [],
				version: 1,
				updatedAt: "2026-12-28",
			})),
		);
		const template = toExamTemplate(
			exam([]),
			title({
				questionCount: 8,
				distribution: [
					{
						subjectId: "anayasa",
						label: "Anayasa",
						count: 8,
						topicIds: ["anayasa/genel-esaslar"],
					},
				],
			}),
		);

		expect(template.id).toBe("test-2027/memur");
		const { questions, shortfalls } = buildExam(template, pool, "tohum");
		expect(shortfalls).toEqual([]);
		expect(questions).toHaveLength(8);
		expect(questions.every((q) => q.topicId === "anayasa/genel-esaslar")).toBe(true);
	});
});

describe("institutionExamSchema", () => {
	it("biçimi bozuk kimlikleri ve tarihi reddeder", () => {
		const ok = exam([title()]);
		expect(institutionExamSchema.safeParse(ok).success).toBe(true);
		expect(
			institutionExamSchema.safeParse({ ...ok, id: "ÇŞİDB 2027" }).success,
		).toBe(false);
		expect(
			institutionExamSchema.safeParse({ ...ok, writtenExamDate: "27.02.2027" })
				.success,
		).toBe(false);
		expect(
			institutionExamSchema.safeParse({
				...ok,
				titles: [title({ productId: "tam_erisim" })],
			}).success,
		).toBe(false);
	});
});
