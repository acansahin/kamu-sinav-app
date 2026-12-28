import { afterEach, describe, expect, it, vi } from "vitest";
import { loadQuestions, topicsForSlices } from "@/lib/content/question-loader";
import { findShortfalls } from "@/lib/selector/exam-selector";
import type { MockExamTemplate } from "@/types/content";
import type { TopicRef } from "@/types/ui";

function topic(subjectId: string, topicSlug: string, questionCount: number): TopicRef {
	return {
		topicId: `${subjectId}/${topicSlug}`,
		subjectId,
		subjectName: subjectId,
		topicSlug,
		topicName: topicSlug,
		questionCount,
		hasSummary: true,
	};
}

const TOPICS = [
	topic("657", "a", 10),
	topic("657", "b", 5),
	topic("657", "bos", 0),
	topic("etik", "c", 20),
];

afterEach(() => {
	vi.unstubAllGlobals();
	vi.unstubAllEnvs();
});

describe("topicsForSlices", () => {
	it("dilimin dersini alır, sorusuz konuyu istemez", () => {
		const slugs = topicsForSlices(TOPICS, [{ subjectId: "657", count: 1 }]).map(
			(t) => t.topicSlug,
		);
		expect(slugs).toEqual(["a", "b"]);
	});
});

describe("findShortfalls", () => {
	const template = {
		distribution: [
			{ subjectId: "657", count: 6, topicIds: ["657/b"] },
			{ subjectId: "etik", count: 20 },
			{ subjectId: "harcirah", count: 5 },
		],
	} as unknown as MockExamTemplate;

	it("konu sınırını ve olmayan dersi hesaba katar", () => {
		expect(findShortfalls(template, TOPICS)).toEqual([
			{ subjectId: "657", requested: 6, available: 5 },
			{ subjectId: "harcirah", requested: 5, available: 0 },
		]);
	});
});

describe("loadQuestions", () => {
	it("alt dizinde yayınlanınca adresin başına basePath koyar", async () => {
		vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/kamu-sinav-app");
		const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () =>
			Response.json([{ id: "q1" }]),
		);
		vi.stubGlobal("fetch", fetchMock);

		expect(await loadQuestions([TOPICS[0], TOPICS[1]])).toHaveLength(2);
		expect(fetchMock.mock.calls[0][0]).toBe(
			"/kamu-sinav-app/content/questions/657/a.json",
		);
	});

	it("tek dosya bile gelmezse eksik havuz döndürmez, hata verir", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async (url: string) =>
				url.includes("/b.json")
					? new Response(null, { status: 404 })
					: Response.json([]),
			),
		);
		await expect(loadQuestions([TOPICS[0], TOPICS[1]])).rejects.toThrow("657/b");
	});
});
