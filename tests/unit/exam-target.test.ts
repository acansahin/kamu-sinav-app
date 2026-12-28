import { describe, expect, it } from "vitest";
import {
	singleTopicSlug,
	countdownLabel,
	daysUntil,
	findPackage,
	formatExamDate,
	groupByInstitution,
	groupByLesson,
	topicsForTarget,
} from "@/lib/content/exam-target";
import type { PackageLesson, PackageRef, TopicRef } from "@/types/ui";

function lesson(subjectId: string, extra: Partial<PackageLesson> = {}): PackageLesson {
	return { subjectId, label: subjectId, count: 5, ready: true, ...extra };
}

function pkg(key: string, lessons: PackageLesson[]): PackageRef {
	const [examId, titleId] = key.split("/");
	return {
		key,
		examId,
		titleId,
		titleName: titleId,
		institutionName: examId,
		institutionShortName: examId,
		writtenExamDate: "2027-02-27",
		status: "preparing",
		lessons,
		template: {
			id: key,
			name: key,
			examKind: "gorevde-yukselme",
			questionCount: 5,
			durationSeconds: 60,
			passingScore: 60,
			negativeMarking: false,
			distribution: lessons,
		},
	};
}

function topic(subjectId: string, topicSlug: string): TopicRef {
	return {
		topicId: `${subjectId}/${topicSlug}`,
		subjectId,
		subjectName: subjectId,
		topicSlug,
		topicName: topicSlug,
		questionCount: 10,
		hasSummary: true,
	};
}

describe("geri sayım", () => {
	it("ay ve yıl sınırını doğru sayar", () => {
		expect(daysUntil("2027-02-27", "2026-12-28")).toBe(61);
		expect(daysUntil("2027-02-27", "2027-02-27")).toBe(0);
		expect(daysUntil("2027-02-27", "2027-03-01")).toBe(-2);
	});

	it("geçmiş sınav için eksi gün yazmaz", () => {
		expect(countdownLabel(61)).toBe("Yazılı sınava 61 gün kaldı");
		expect(countdownLabel(0)).toBe("Yazılı sınav bugün");
		expect(countdownLabel(-2)).toBe("Yazılı sınav yapıldı");
	});

	it("tarihi saat diliminden bağımsız yazar", () => {
		expect(formatExamDate("2027-02-27")).toBe("27 Şubat 2027");
	});
});

describe("seçili paket", () => {
	const packages = [pkg("a/memur", [lesson("657")]), pkg("b/sef", [lesson("etik")])];

	it("kaldırılmış paket seçilmemiş sayılır", () => {
		expect(findPackage(packages, "b/sef")?.key).toBe("b/sef");
		expect(findPackage(packages, "eski/memur")).toBeNull();
		expect(findPackage(packages, undefined)).toBeNull();
	});

	it("aynı kurumun unvanlarını tek kurumda toplar", () => {
		const groups = groupByInstitution([...packages, pkg("a/sef", [])]);
		expect(groups.map((g) => [g.examId, g.packages.length])).toEqual([
			["a", 2],
			["b", 1],
		]);
	});
});

describe("derslerin öbeklenmesi", () => {
	it("ilandaki sırayı korur ve hiçbir dersi düşürmez", () => {
		const subjects = [{ id: "anayasa" }, { id: "657" }, { id: "etik" }];
		const target = pkg("a/memur", [
			lesson("etik"),
			lesson("harcirah", { ready: false }),
			lesson("657"),
		]);

		const { inExam, others } = groupByLesson(subjects, target);
		expect(inExam.map((e) => e.subject?.id ?? null)).toEqual(["etik", null, "657"]);
		expect(others).toEqual([{ id: "anayasa" }]);
	});
});

describe("birkaç konusu sınavda olan ders", () => {
	const target = pkg("a/memur", [
		lesson("ortak", { topicIds: ["ortak/harcirah"] }),
		lesson("ortak", { topicIds: ["ortak/kvkk"] }),
	]);

	it("her konusu ayrı ders sayılır, ders ötekilerde de kalır", () => {
		const { inExam, others } = groupByLesson([{ id: "ortak" }], target);
		expect(inExam).toHaveLength(2);
		expect(others).toEqual([{ id: "ortak" }]);
	});

	it("bağlantı dersin değil konunun sayfasına gider", () => {
		expect(singleTopicSlug(target.lessons[0])).toBe("harcirah");
		expect(singleTopicSlug(lesson("657"))).toBeNull();
		expect(singleTopicSlug(lesson("a", { topicIds: ["a/x", "a/y"] }))).toBeNull();
	});
});

describe("topicsForTarget", () => {
	const topics = [topic("657", "a"), topic("657", "b"), topic("etik", "c")];

	it("yalnızca sınavın konularını, varsa konu sınırıyla verir", () => {
		const whole = pkg("a/memur", [lesson("657")]);
		const limited = pkg("a/memur", [lesson("657", { topicIds: ["657/b"] })]);
		expect(topicsForTarget(topics, whole)).toHaveLength(2);
		expect(topicsForTarget(topics, limited).map((t) => t.topicSlug)).toEqual(["b"]);
	});

	it("seçim yoksa veya sınavın hiçbir dersi hazır değilse hepsini verir", () => {
		expect(topicsForTarget(topics, null)).toHaveLength(3);
		expect(topicsForTarget(topics, pkg("a/x", [lesson("yok")]))).toHaveLength(3);
	});
});
