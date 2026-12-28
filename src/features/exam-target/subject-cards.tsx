"use client";

import { CardLink } from "@/components/ui/card";
import {
	LessonCountBadge,
	LessonGroups,
} from "@/features/exam-target/lesson-groups";
import { lessonRoute, singleTopicSlug } from "@/lib/content/exam-target";
import { routes } from "@/lib/routes";
import type { PackageLesson, PackageRef } from "@/types/ui";

export interface SubjectCardData {
	id: string;
	name: string;
	description: string;
	topicCount: number;
	readySummaries: number;
	questionCount: number;
	topics: { slug: string; questionCount: number }[];
}

/** Konular sayfasının ders kartları. */
export function SubjectCards({
	packages,
	subjects,
}: {
	packages: PackageRef[];
	subjects: SubjectCardData[];
}) {
	return (
		<LessonGroups
			packages={packages}
			subjects={subjects}
			listClassName="grid gap-3 sm:grid-cols-2"
			renderSubject={(subject, lesson) =>
				lesson && singleTopicSlug(lesson) ? (
					<TopicCard subject={subject} lesson={lesson} />
				) : (
					<CardLink href={routes.subject(subject.id)} className="h-full">
						<h2 className="text-lg font-bold">{subject.name}</h2>
						<p className="mt-1 text-sm text-fg-muted">{subject.description}</p>
						<p className="mt-3 text-sm font-medium text-fg-subtle">
							{subject.topicCount} konu · {subject.readySummaries} özet hazır ·{" "}
							{subject.questionCount} soru
						</p>
						{lesson && (
							<p className="mt-3">
								<LessonCountBadge lesson={lesson} />
							</p>
						)}
					</CardLink>
				)
			}
		/>
	);
}

/** Sınavda dersin tek konusu soruluyorsa kart o konunun adını ve sayısını taşır. */
function TopicCard({
	subject,
	lesson,
}: {
	subject: SubjectCardData;
	lesson: PackageLesson;
}) {
	const slug = singleTopicSlug(lesson);
	const topic = subject.topics.find((item) => item.slug === slug);

	return (
		<CardLink href={lessonRoute(lesson)} className="h-full">
			<h2 className="text-lg font-bold">{lesson.label}</h2>
			<p className="mt-3 text-sm font-medium text-fg-subtle">
				{topic?.questionCount ?? 0} soru
			</p>
			<p className="mt-3">
				<LessonCountBadge lesson={lesson} />
			</p>
		</CardLink>
	);
}
