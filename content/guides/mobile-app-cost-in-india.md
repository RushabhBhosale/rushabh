An app costs more than a website of the same size because every screen has to work on many phones, and because most apps need a system behind them. The number of screens, that system and the services it connects to decide most of the price.

## One codebase or two?

Building a separate Android app and iPhone app means writing everything twice. With React Native or Flutter, one codebase runs on both, which costs less and keeps the two versions in step.

Some features still need code written for each phone. I have done that for [ActiveX](/projects/activex), which talks to Bluetooth scales, and for my [expense tracker](/projects/expense-tracker), which reads bank messages on Android. Only that part is written separately. The rest stays shared.

## What moves the price

- **Screens.** Each one is designed, built and tested on several sizes of phone.
- **The system behind the app.** Accounts, a database and an admin screen are often half of the work.
- **Connections.** Payments, maps, video calls, notifications and devices each add setup on Android and on iPhone.
- **Custom design.** A look of your own takes longer than standard parts.
- **Store release.** Listings, screenshots and review rounds happen after the app is finished.

## What this looks like in real projects

- [Healthnovo](/projects/healthnovo) has video consultations, payments and notifications. Each is a separate service that must work on both phones.
- [Wayfare](/projects/wayfare) has maps, weather and AI-written travel plans, but no payments.
- [ActiveX](/projects/activex) has fewer services, but the connection to a physical device is the hard part.

## Costs that come later

- A Google Play developer account, which is a one-time fee.
- An Apple developer account, which is a yearly fee.
- Servers for the system behind the app.
- Fees for services such as video calls or SMS.
- Updates when new versions of Android and iOS arrive.

## How to spend less on the first version

1. Write down the one thing a person must be able to do in the app.
2. Remove every screen that does not help them do it.
3. Launch that, watch how people use it, and pay for the next feature when you know it is needed.

If people will only open it now and then, ask whether a good website would do the job. I will tell you if I think so. You can [read more about app development](/services/mobile-app-development) or [send me your idea](/contact).
