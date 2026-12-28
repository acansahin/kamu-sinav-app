"use client";

import { CardLink } from "@/components/ui/card";
import {
	LessonCountBadge,
	LessonGroups,
} from "@/features/exam-target/lesson-groups";
import { routes } from "@/lib/routes";
import type { PackageRef } from "@/types/ui";

export interface TestSubjectData {
	id: string;
	name: string;
	topics: {
		id: string;
		slug: string;
		name: string;
		testCount: number;
		questionCount: number;
	}[];
}

/** Testler sayfası: ders başlığı altında konuların test kartları. */
export function TopicTestList({
	packages,
	subjects,
}: {
	packages: PackageRef[];
	subjects: TestSubjectData[];
}) {
	return (
		<LessonGroups
			packages={packages}
			subjects={subjects}
			listClassName="space-y-8"
			renderSubject={(subject, lesson) => (
				<section>
					<div className="mb-3 flex flex-wrap items-center gap-3">
						<h2 className="text-xl font-bold">
							{/* Konu sınırı varsa aynı ders birkaç kez geçer; ilandaki ad ayırır. */}
							{lesson?.topicIds ? lesson.label : subject.name}
						</h2>
						<LessonCountBadge lesson={lesson} />
					</div>
					<ul className="space-y-3">
						{subject.topics
							.filter(
								(topic) =>
									!lesson?.topicIds || lesson.topicIds.includes(topic.id),
							)
							.map((topic) => (
								<li key={topic.id}>
									<CardLink href={routes.topicTest(subject.id, topic.slug)}>
										<h3 className="font-semibold">{topic.name}</h3>
										<p className="mt-1 text-sm text-fg-muted">
											{topic.testCount} test · {topic.questionCount} soru
										</p>
									</CardLink>
								</li>
							))}
					</ul>
				</section>
			)}
		/>
	);
}
