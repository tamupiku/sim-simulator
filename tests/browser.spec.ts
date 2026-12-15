import { test, expect } from "@playwright/test";
for (const width of [360, 390, 430])
  test("前提・広告・免責の表示 " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/?v=old&data=20&call=0");
    const notes = page.locator("#notes li");
    await expect(notes).toHaveCount(3);
    const date = (await page.locator("header small").innerText()).match(
      /\d{4}-\d{2}-\d{2}/,
    )?.[0];
    expect(date).toBeTruthy();
    await expect(notes.last()).toContainText("料金確認日（" + date + "）");
    await expect(page.locator("#notes li strong")).toHaveCount(3);
    for (const item of await page.locator("footer details").all()) {
      const summary = item.locator("summary");
      const title = await summary.innerText();
      await summary.click();
      const body = item.locator("div");
      await expect(body).toBeVisible();
      if (
        title === "広告・ランキングについて" ||
        title === "利用上の注意・免責事項"
      ) {
        await expect(body.locator("li strong")).toHaveCount(
          title.startsWith("広告") ? 4 : 3,
        );
      }
      await expect
        .poll(() =>
          body.evaluate(
            (el) =>
              el.getBoundingClientRect().bottom <=
              el.parentElement!.getBoundingClientRect().bottom + 1,
          ),
        )
        .toBeTruthy();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await summary.click();
      await expect(body).toBeHidden();
    }
  });
for (const width of [320, 390, 1280])
  test("試算・共有 " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/");
    const bill = page.getByLabel("毎月のスマホ代", { exact: false });
    await bill.fill("8200");
    await expect(page.locator(".big")).toContainText("72,264円");
    await page
      .getByRole("button", { name: "試算結果とランキングを見る" })
      .click();
    await expect(page.locator("#result")).toBeFocused();
    await page.getByRole("button", { name: "プラン比較", exact: true }).click();
    await expect(page.locator("#ranking")).toBeFocused();
    const more = page.locator(".more-plans > summary");
    await expect(page.locator("article:visible")).toHaveCount(3);
    await more.click();
    await expect(page.locator("article:visible")).toHaveCount(6);
    await expect(page.locator('[data-rank="4"]')).toContainText("4位");
    for (const name of ["通常月額", "3年総額", "初年度総額"]) {
      await page.getByRole("button", { name, exact: true }).click();
      const provider = name === "初年度総額" ? "楽天モバイル" : "IIJmio";
      await expect(page.locator(".hero")).toContainText(provider);
      await expect(page.locator('[data-rank="1"]')).toContainText(provider);
      await expect(
        page.locator("article").first().locator(".primary dt"),
      ).toHaveText(name);
      await expect(
        page.locator("article").first().locator(".cta"),
      ).toHaveAttribute("target", "_blank");
      await expect(
        page.locator("article").first().locator(".cta"),
      ).toHaveAttribute("rel", /noopener noreferrer/);
    }
    await expect(page.locator('[data-rank="6"]')).toBeVisible();
    await more.click();
    await expect(page.locator("article:visible")).toHaveCount(3);
    await page.locator("#ranking .jumps").getByText("条件を変更").click();
    await expect(page.locator("#settings")).toBeFocused();
    await expect(page.locator("#sharing code")).not.toContainText("bill=");
    await page.locator("#sharing").getByText("月額", { exact: true }).click();
    await expect(page.locator("#sharing code")).toContainText("bill=8200");
    await expect(page.locator("#sharing")).toContainText("月額8,200円");
    await page.locator("#sharing").getByText("月額", { exact: true }).click();
    await expect(page.locator("#sharing")).not.toContainText("月額8,200円");
    await page.locator("#sharing").getByLabel("通話アプリ・契約履歴").click();
    await expect(page.locator("#sharing code")).toContainText("fifth=");
    await expect(page.locator("#sharing code")).not.toContainText("bill=");
    await page.locator("#sharing").getByLabel("通話アプリ・契約履歴").click();
    for (const rank of [1, 2, 3]) {
      const badge = page.locator(`article [data-rank="${rank}"]`);
      await expect(badge).toContainText(rank + "位");
      await expect(badge.locator("svg")).toBeVisible();
    }
    const policies = page.locator("footer details");
    const contact = page.getByRole("link", { name: "お問い合わせフォーム" });
    await expect(contact).toBeVisible();
    await expect(contact).toHaveAttribute(
      "href",
      "https://docs.google.com/forms/d/e/1FAIpQLSd9iYc--oFHQYG-86TUqO_K-qNPZ7Hxh__bXc3VhCSs_TBosg/viewform",
    );
    await expect(contact).toHaveAttribute("target", "_blank");
    await expect(policies).toHaveCount(5);
    for (const section of await policies.all()) {
      await section.locator("summary").click();
      await expect(section.locator("div")).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await section.locator("summary").click();
    }
    await bill.focus();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(page.locator(".dock")).toBeHidden();
    await page.keyboard.press("Tab");
    await page.getByRole("button", { name: "〜10GB" }).click();
    await expect(page).toHaveURL(/data=10/);
    for (const box of await page
      .locator("section")
      .filter({ hasText: "試算を共有する" })
      .locator("input")
      .all())
      await box.check();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const shared = new URL(
      (await page.locator("a[href*=twitter]").getAttribute("href"))!,
    ).searchParams.get("url")!;
    const link = new URL(shared);
    await page.goto(link.pathname + link.search + link.hash);
    await expect(bill).toHaveValue("8200");
    await page.goto("/?v=old&data=3");
    await expect(page.getByText(/料金版が異なる/)).toBeVisible();
    await page.goBack();
    await expect(bill).toHaveValue("8200");
    await page.goto("/?data=more&sort=monthly#share=1");
    await expect(page.locator(".settings .alert")).toContainText("通信量");
    await expect(page.locator("article")).toHaveCount(0);
    await page.getByRole("button", { name: "入力内容を確認して試算" }).click();
    await expect(page.locator(".hero")).toContainText("通常月額順");
    await expect(more).toHaveCount(0);
    await page.getByRole("button", { name: "リセット" }).click();
    await expect(page.locator(".hero")).toContainText("初年度総額順");
    await expect(page.locator("#sharing code")).not.toContainText("bill=");
  });
