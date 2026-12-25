# Google Play plan

Checked by web search on 25 December 2026. Read the linked pages again before you apply, because they change often.

## Cost
- Google Play account: a one-time fee, widely reported as US$25. I could not confirm the amount on a Google page, so check it when you register.
- This app: no server, no AI bill and no paid services.

## Steps
1. An adult opens the developer account, because identity checks apply.
2. Put the text of `docs/PRIVACY.md` on a public web page as the privacy policy, with a contact address. Google asks for one [even if the app collects nothing](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en-GB). It must also be linked or shown inside the app, so add it to the grown-up page.
3. Fill in the [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). The offline version collects and shares nothing.
4. Set the target audience. It includes children, so the [Families rules](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) apply. This app has no adverts, tracking, outside links or chat.
5. Play needs an app bundle (`.aab`), not an APK. Build it with the `bundleRelease` Gradle task and the same signing key.
6. A personal account made after 13 November 2023 must run a [closed test with at least 12 testers who stay opted in for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-IN). Ask 15 to 20 adults, such as teachers and parents, in case some leave.
7. Apply for production access and answer Google's questions about the test.

**Realistic time:** at least three weeks, because of the 14-day test and review.

## Sharing the APK before that
- Android warns about apps from outside the Play Store. Tell people to install only the file you send them.
- Google is rolling out [developer verification](https://support.google.com/android-developer-console/answer/16561738?hl=en) for such apps. It reaches more countries from 2027. Sources disagree on the exact date and none names India, so plan for Google Play.
- Moving from the APK to Google Play: if Google holds a different signing key, students must reinstall and would lose their data. During Play App Signing setup, choose to upload the existing key.
