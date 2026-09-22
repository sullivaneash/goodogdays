import { expect, test } from "@playwright/test";

for (const referredBy of ["Happy Paws Coffee", ""]) {
  test(`flyer attribution survives browsing; referral ${referredBy ? "provided" : "optional"}`, async ({ page, request }) => {
    const redirect = await request.get('/flyer', { maxRedirects: 0 });
    expect(redirect.status()).toBe(307);
    expect(redirect.headers().location).toContain('utm_campaign=business_handouts');
    await page.route('https://www.googletagmanager.com/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
    let submitted: Record<string, unknown> | undefined;
    await page.route('https://formspree.io/f/xbgjqyyz', async route => {
      submitted = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await page.goto('/flyer');
    await expect.poll(() => page.evaluate(() => window.dataLayer?.find(e => e.event === 'page_view')?.page_location)).toContain('utm_source=local_businesses');
    await page.locator('footer a[href="/services"]').click();
    await page.locator('#good-dog-session a[data-track-event="service_cta_click"]').click();
    await page.getByRole('button', { name: /Continue/ }).click();
    await page.getByLabel('Dog’s name', { exact: true }).fill('Flyer Dog');
    await page.getByLabel('Age or best guess').fill('4');
    await page.getByRole('button', { name: /Continue/ }).click();
    await page.getByLabel('When or how often do you need help?').selectOption('Not sure yet — help me plan');
    await page.getByLabel('Your name', { exact: true }).fill('Flyer Owner');
    await page.getByLabel('Email', { exact: true }).fill('flyer@example.com');
    await page.getByLabel('Mobile number', { exact: true }).fill('7705550123');
    await page.getByLabel('ZIP code', { exact: true }).fill('30040');
    await page.getByLabel('Who referred you? (optional)').fill(referredBy);
    await page.getByRole('button', { name: 'Send Request' }).click();
    await expect(page.getByRole('heading', { name: 'Good things ahead for Flyer Dog.' })).toBeVisible();
    expect(submitted).toMatchObject({ referredBy, utmSource: 'local_businesses', utmMedium: 'print', utmCampaign: 'business_handouts', utmContent: 'flyer_qr' });
    const events = await page.evaluate(() => JSON.stringify(window.dataLayer));
    expect(events).not.toContain('Happy Paws Coffee');
    expect(events).toContain('intake_submit');
  });
}
