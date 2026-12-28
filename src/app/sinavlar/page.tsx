import type { Metadata } from "next";
import { InstitutionList } from "@/features/exam-target/institution-list";
import { getPackageRefs } from "@/lib/content/package-refs";

export const metadata: Metadata = { title: "Sınavını seç" };

export default async function ExamsPage() {
	const packages = await getPackageRefs();

	return (
		<div>
			<h1 className="mb-1 text-2xl font-bold">Sınavını seç</h1>
			<p className="mb-6 text-fg-muted">
				Önce kurumunu, sonra unvanını seç. Sınavında çıkan dersler öne gelir;
				seçimini istediğin zaman değiştirebilirsin.
			</p>
			<InstitutionList packages={packages} />
		</div>
	);
}
