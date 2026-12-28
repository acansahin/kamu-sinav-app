import { CircleCheck, Hourglass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PackageRef } from "@/types/ui";

export function PackageStatusBadge({ status }: { status: PackageRef["status"] }) {
	return status === "published" ? (
		<Badge tone="correct">
			<CircleCheck aria-hidden size={14} />
			Hazır
		</Badge>
	) : (
		<Badge>
			<Hourglass aria-hidden size={14} />
			Hazırlanıyor
		</Badge>
	);
}
