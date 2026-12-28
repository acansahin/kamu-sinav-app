import type { MockExamTemplate, TitlePackage } from "@/types/content";

/**
 * Sunucu bileşenlerinden istemci bileşenlerine geçirilen sadeleştirilmiş
 * içerik referansları.
 *
 * Tam `CompiledSubject` ağacını istemciye göndermek gereksiz yük olurdu;
 * istemcinin ihtiyacı olan tek şey konuyu adlandırmak ve ona bağlantı kurmak.
 */
export interface TopicRef {
	topicId: string;
	subjectId: string;
	subjectName: string;
	topicSlug: string;
	topicName: string;
	questionCount: number;
	hasSummary: boolean;
}

/** Paketin tek bir dersi: sınavdaki payı ve içeriğinin hazır olup olmadığı. */
export interface PackageLesson {
	subjectId: string;
	/** İlandaki adı; içeriği henüz yazılmamış dersin elimizdeki tek adı budur. */
	label: string;
	/** Sınavda bu dersten çıkan soru sayısı. */
	count: number;
	/** Doluysa sınav dersin yalnızca bu konularını soruyor. */
	topicIds?: string[];
	/** Ders havuzda var ve yayımlanmış sorusu var. */
	ready: boolean;
}

/** Bir kurumun bir unvanı için hazırlanan paket (`content/exam-packages/`). */
export interface PackageRef {
	/** "csidb-2027/memur" — `StudySettings.targetExam` bunu saklar. */
	key: string;
	examId: string;
	titleId: string;
	titleName: string;
	institutionName: string;
	institutionShortName: string;
	/** "2027-02-27" */
	writtenExamDate: string;
	status: TitlePackage["status"];
	lessons: PackageLesson[];
	template: MockExamTemplate;
}
