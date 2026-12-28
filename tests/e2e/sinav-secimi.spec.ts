import { expect, test } from "@playwright/test";
import { sikSec } from "./yardimcilar";

/**
 * Sınav seçimi akışı: kurum → unvan → dersler → deneme (SINAV_PAKETLERI_PLANI §5).
 */

const PAKET = "/sinavlar/csidb-2027/memur/";

async function sinavSec(page: import("@playwright/test").Page) {
	await page.goto(PAKET);
	await page.getByRole("button", { name: "Bu sınava hazırlanıyorum" }).click();
	await expect(page.getByText("Bu sınava hazırlanıyorsun")).toBeVisible();
}

test("ana sayfadan sınav seçilir ve geri sayım görünür", async ({ page }) => {
	await page.clock.setFixedTime(new Date("2026-12-28T10:00:00+03:00"));
	await page.goto("/");
	await page.getByRole("link", { name: /Hangi sınava hazırlanıyorsun/ }).click();
	await page.getByRole("link", { name: /Çevre, Şehircilik/ }).click();
	await page.getByRole("link", { name: /^Memur/ }).click();
	await page.getByRole("button", { name: "Bu sınava hazırlanıyorum" }).click();
	await expect(page.getByText("Bu sınava hazırlanıyorsun")).toBeVisible();

	await page.goto("/");
	await expect(
		page.getByRole("heading", { name: "Yazılı sınava 61 gün kaldı" }),
	).toBeVisible();
});

test("dersler sınavdaki paylarıyla öne gelir, ötekiler kaybolmaz", async ({
	page,
}) => {
	await sinavSec(page);
	await page.goto("/konular/");

	await expect(page.getByRole("heading", { name: "ÇŞİDB Memur dersleri" })).toBeVisible();
	await expect(page.getByRole("link", { name: /657 Sayılı.*Sınavda 8 soru/ })).toBeVisible();
	await expect(
		page.getByRole("link", { name: /6245 sayılı Harcırah.*Sınavda 5 soru/ }),
	).toHaveAttribute("href", /ortak-mevzuat\/harcirah/);

	const anayasa = page.getByRole("link", { name: /Anayasa/ }).first();
	await expect(anayasa).toBeHidden();
	await page.getByText(/^Diğer dersler/).click();
	await expect(anayasa).toBeVisible();
});

test("hazırlanan paketin denemesi başlatılamaz, genel denemeler durur", async ({
	page,
}) => {
	await sinavSec(page);
	await page.goto("/deneme/");

	await expect(page.getByText("ÇŞİDB · Memur denemesi hazırlanıyor")).toBeVisible();
	await expect(page.getByRole("button", { name: "Sınavı başlat" })).toHaveCount(3);
});

test("seçim Ayarlar'dan kaldırılınca bugünkü liste geri gelir", async ({ page }) => {
	await sinavSec(page);
	await page.goto("/ayarlar/");
	await page.getByRole("button", { name: "Seçimi kaldır" }).click();
	await expect(page.getByRole("link", { name: "Sınavını seç" })).toBeVisible();

	await page.goto("/konular/");
	await expect(page.getByText(/^Diğer dersler/)).toHaveCount(0);
});

test("sorular okunamazsa hata söylenir, yarım sınav silinmez", async ({
	page,
	context,
}) => {
	await page.goto("/deneme/");
	await page.getByRole("button", { name: "Sınavı başlat" }).first().click();
	await expect(page.getByText(/Soru 1 \/ 20/)).toBeVisible();
	await sikSec(page);
	await page.waitForTimeout(6000);
	await page.goto("/deneme/");

	await context.route("**/content/questions/**", (route) => route.abort());
	await page.getByRole("button", { name: "Devam et" }).click();
	await expect(page.getByText("Sorular yüklenemedi")).toBeVisible();

	await context.unroute("**/content/questions/**");
	await page.getByRole("button", { name: "Devam et" }).click();
	await expect(page.getByText(/Soru 1 \/ 20/)).toBeVisible();
});
