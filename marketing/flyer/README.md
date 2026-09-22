# Business handout QR campaign

## Files and launch status

- `flyer-direct.svg` / `flyer-direct.png`: encodes the existing homepage with campaign parameters. Opens the live site now; full GA campaign attribution and retained inquiry attribution require deploying the accompanying tracking fix.
- `flyer.svg` / `flyer.png`: encodes https://www.goodogdays.com/flyer. **Do not print until the new redirect is deployed and tested on the live domain.** This is the recommended long-term version: short, branded, and its destination can be changed without reprinting.
- Both use navy #0f2942 on white, Q error correction, integer-sized pixels, and at least four modules of quiet space. Both PNG payloads were decoded with Apple Vision and matched the expected URLs.

Destination:
https://www.goodogdays.com/?utm_source=local_businesses&utm_medium=print&utm_campaign=business_handouts&utm_content=flyer_qr

Suggested caption: “Scan to explore dog care & check availability.”
Print around 1.25 inches square or larger; preserve the white border. Use SVG for sharp scaling. Test a final printed proof with phone cameras before a bulk run. Keep a readable `goodogdays.com` URL nearby.

## Why this destination

Recommendation, not an experimentally proven winner: send first-time business-handout visitors to the homepage, which introduces services, local coverage and credibility before the inquiry. A direct `#inquiry` link is worth testing later for a flyer that already provides enough details to make a decision. Redirects themselves do not increase conversion; the branded path gives destination control and a shorter QR payload. The redirect is temporary (307), so browsers do not permanently lock in its current destination.

Google recommends utm_source, utm_medium and utm_campaign for intentionally tagged URLs:
https://support.google.com/analytics/answer/10917952

Nielsen Norman Group recommends reducing unnecessary form questions and clearly distinguishing optional fields. The new “Who referred you? (optional)” field appears at the final step and accepts either a business or person. It is sent to Formspree as `referredBy`, never as an analytics event parameter:
https://www.nngroup.com/articles/web-form-design/

DENSO WAVE specifies a four-module quiet zone:
https://www.qrcode.com/en/howto/code.html/index.html

## Reporting after deployment

In GA4 Traffic acquisition, select Session campaign and find `business_handouts`; source/medium is `local_businesses / print`. The custom print medium may appear in Unassigned in default channel groupings; use the campaign/source/medium dimensions. Mark `intake_submit` as a key event to measure successful inquiry submissions. Compare visits, intake starts and successful submissions; an inquiry is a lead, not a paid booking. SMS clicks indicate intent, not confirmed sent messages or bookings.

This measures loaded visits, not every camera scan. Ad blockers and analytics settings can reduce counts. Formspree inquiries separately carry campaign fields and the optional referral answer. Attribution survives internal navigation within the browser tab; no cross-device or guaranteed cross-session attribution is claimed. One shared QR cannot automatically identify the business where it was scanned: the write-in answer supplies that information. Later, use distinct tagged links for individual businesses or replace the input with the planned options.

## Make one manually for free on a Mac

1. Open Apple's Shortcuts app and create a new shortcut.
2. Add a Text action and paste the complete destination URL above (or the short /flyer URL after deployment).
3. Add Generate QR Code, using the Text output.
4. Add Save File, enable Ask Where to Save, and run the shortcut.
5. Place the saved image in your flyer and add the caption outside its white border.

Apple's Shortcuts guide: https://support.apple.com/guide/shortcuts-mac/welcome/mac

For the navy custom version, use the included SVG/PNG. The code needs no paid QR service or subscription. Keep the domain and destination operational. Avoid placing artwork over the code.

To regenerate these navy files locally using Apple's frameworks (requires Xcode Command Line Tools):

    swift marketing/flyer/generate-qr.swift "$PWD/marketing/flyer"

## Implementation and validation

Local changes add /flyer, optional referral collection, session-scoped campaign persistence for both inquiry forms, and campaign parameters on analytics page views (arbitrary query strings are excluded). Browser tests stub Formspree, so no test inquiry was delivered. Six tests passed covering the new campaign flow and existing intake behavior; lint and TypeScript passed. The Vercel connector returned “Tool deploy_to_vercel not found”; these changes have not been deployed by this task.

Production validation: `next build --webpack` passed. The default Turbopack build hit an environment port-binding permission error, including on retry. No production deployment was performed.
