import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { CardLink } from "@/components/ui/card";
import { Countdown } from "@/features/exam-target/countdown";
import { PackageStatusBadge } from "@/features/exam-target/package-status-badge";
import {
	countReadyLessons,
	formatExamDate,
	groupByInstitution,
} from "@/lib/content/exam-target";
import { getPackageRefs } from "@/lib/content/package-refs";
import { routes } from "@/lib/routes";

interface Props {
	params: Promise<{ sinav: string }>;
}

async function findInstitution(examId: string) {
	const groups = groupByInstitution(await getPackageRefs());
	return groups.find((group) => group.examId === examId);
}

/** Statik export: tüm kurum sayfaları derleme zamanında üretilir. */
export async function generateStaticParams() {
	return groupByInstitution(await getPackageRefs()).map((group) => ({
		sinav: group.examId,
	}));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const institution = await findInstitution((await params).sinav);
	return { title: institution?.institutionName ?? "Sınav" };
}

export default async function InstitutionExamPage({ params }: Props) {
	const institution = await findInstitution((await params).sinav);
	if (!institution) notFound();

	return (
		<div>
			<Breadcrumb items={[{ href: "/sinavlar", label: "Sınavlar" }]} />
			<h1 className="mb-1 text-2xl font-bold">{institution.institutionName}</h1>
			<p className="mb-6 text-fg-muted">
				Yazılı sınav {formatExamDate(institution.writtenExamDate)} ·{" "}
				<Countdown day={institution.writtenExamDate} />
			</p>

			<h2 className="mb-3 text-xl font-bold">Unvanını seç</h2>
			<ul className="space-y-3">
				{institution.packages.map((item) => (
					<li key={item.key}>
						<CardLink
							href={routes.titlePackage(item.examId, item.titleId)}
							className="flex items-center gap-3"
						>
							<div className="min-w-0 flex-1">
								<h3 className="font-bold">{item.titleName}</h3>
								<p className="mt-1 text-sm text-fg-muted">
									{item.template.questionCount} soru · {item.lessons.length} dersin{" "}
									{countReadyLessons(item)} tanesi hazır
								</p>
								<div className="mt-3">
									<PackageStatusBadge status={item.status} />
								</div>
							</div>
							<ArrowRight
								aria-hidden
								size={18}
								className="shrink-0 text-fg-subtle"
							/>
						</CardLink>
					</li>
				))}
			</ul>
		</div>
	);
}
