import { Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Card, SectionHeading } from "@/components/ui/card";
import { Countdown } from "@/features/exam-target/countdown";
import { PackageStatusBadge } from "@/features/exam-target/package-status-badge";
import { TargetPicker } from "@/features/exam-target/target-picker";
import {
	countReadyLessons,
	formatExamDate,
	lessonRoute,
} from "@/lib/content/exam-target";
import { getPackageRefs } from "@/lib/content/package-refs";
import { getContactEmail } from "@/lib/legal/data-controller";
import { contentRepository } from "@/lib/repositories/content.repository";
import { routes } from "@/lib/routes";

interface Props {
	params: Promise<{ sinav: string; unvan: string }>;
}

async function findRef({ params }: Props) {
	const { sinav, unvan } = await params;
	const packages = await getPackageRefs();
	return {
		packages,
		item: packages.find((p) => p.examId === sinav && p.titleId === unvan),
	};
}

/** Statik export: tüm paket sayfaları derleme zamanında üretilir. */
export async function generateStaticParams() {
	return (await getPackageRefs()).map((item) => ({
		sinav: item.examId,
		unvan: item.titleId,
	}));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
	const { item } = await findRef(props);
	return {
		title: item ? `${item.institutionShortName} ${item.titleName}` : "Sınav",
	};
}

export default async function TitlePackagePage(props: Props) {
	const [{ packages, item }, manifest] = await Promise.all([
		findRef(props),
		contentRepository.getManifest(),
	]);
	if (!item) notFound();

	const exam = manifest.institutionExams.find((e) => e.id === item.examId);
	const verified = exam?.source.distributionStatus === "official";
	const contact = getContactEmail();
	const name = `${item.institutionShortName} ${item.titleName}`;

	return (
		<div className="space-y-8">
			<section>
				<Breadcrumb
					items={[
						{ href: "/sinavlar", label: "Sınavlar" },
						{
							href: routes.institutionExam(item.examId),
							label: item.institutionShortName,
						},
					]}
				/>
				<h1 className="mb-1 text-2xl font-bold">{item.titleName}</h1>
				<p className="mb-3 text-fg-muted">{item.institutionName}</p>
				<PackageStatusBadge status={item.status} />

				<Card className="mt-4">
					<p className="text-lg font-bold">
						<Countdown day={item.writtenExamDate} />
					</p>
					<p className="mb-4 mt-1 text-sm text-fg-muted">
						{formatExamDate(item.writtenExamDate)} · {item.template.questionCount}{" "}
						soru · {Math.round(item.template.durationSeconds / 60)} dakika · geçme
						notu {item.template.passingScore}
					</p>
					<TargetPicker packages={packages} packageKey={item.key} />
				</Card>
			</section>

			<section>
				<SectionHeading>Sınavda çıkan dersler</SectionHeading>
				<p className="mb-3 text-sm text-fg-muted">
					{item.lessons.length} dersin {countReadyLessons(item)} tanesi hazır.
					{!verified &&
						" Bu dağılım resmî ilanla henüz doğrulanmadı, değişebilir."}
				</p>
				<Card className="py-1">
					<ul className="divide-y divide-line">
						{item.lessons.map((lesson, index) => (
							<li
								key={`${lesson.subjectId}-${index}`}
								className="flex min-h-14 items-center justify-between gap-4 py-2"
							>
								<div className="min-w-0">
									{lesson.ready ? (
										<Link
											href={lessonRoute(lesson)}
											className="inline-flex min-h-11 items-center font-medium text-brand underline"
										>
											{lesson.label}
										</Link>
									) : (
										<>
											<p className="font-medium">{lesson.label}</p>
											<p className="text-sm text-fg-subtle">Hazırlanıyor</p>
										</>
									)}
								</div>
								<p className="shrink-0 text-sm font-semibold tabular-nums text-fg-muted">
									{lesson.count} soru
								</p>
							</li>
						))}
					</ul>
				</Card>
			</section>

			{item.status === "preparing" && contact && (
				<Card>
					<h2 className="font-bold">Paket hazır olunca haber verelim mi?</h2>
					<p className="mt-1 text-sm text-fg-muted">
						Düğme, e-posta uygulamanda hazır bir ileti açar. Göndermezsen bize
						hiçbir bilgi ulaşmaz.
					</p>
					<a
						href={`mailto:${contact}?subject=${encodeURIComponent(`${name} paketi hazır olunca haber verin`)}`}
						className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface-raised px-4 font-semibold text-fg hover:bg-surface-sunken"
					>
						<Mail aria-hidden size={18} />
						Bana haber ver
					</a>
				</Card>
			)}

			<p className="text-sm text-fg-muted">
				Bu uygulama resmî değildir; {item.institutionName} ile bağlantısı yoktur.
				Tarih ve koşullar için kurumun{" "}
				<a
					href={exam?.source.url}
					target="_blank"
					rel="noreferrer"
					className="font-medium text-brand underline"
				>
					kendi duyurusunu
				</a>{" "}
				esas al.
			</p>
		</div>
	);
}
