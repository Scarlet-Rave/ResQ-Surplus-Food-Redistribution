# ResQ

**ResQ connects food businesses, volunteers and food banks, so surplus food reaches people instead of going to waste.**

### [Open the live website](https://scarlet-rave.github.io/ResQ-Surplus-Food-Redistribution/)

No installation or account is required, and your changes stay in your browser.

Choose a user category, press "Fill in a sample account" and sign in. A business offers food, a volunteer joins the donation, and the food bank sees what is coming. The website opens with sample data, so you can try it immediately.

> Improved version, built in 2026. The original was a Foundation group project completed in July 2023.

## Screenshots

The screenshots use sample data.

![The sign-in page](docs/screenshots/sign-in.png)

![The donation page of a volunteer, with one donation selected](docs/screenshots/donation.png)

![The activity page of a business, with a joined donation](docs/screenshots/activity.png)

## Main features

- Has five areas: Individual volunteer, organizational volunteer, food business, food bank and admin
- Adds a surplus food donation in three steps, with a picture and a chosen food bank
- Lets a volunteer join a donation, which then appears in everyone's activity list
- Shows food pictures and volunteer details from the activity list
- Registers new users with separate steps for each category
- Gives a receipt after a practice payment, which you can save
- Collects feedback, which the admin can read
- Works on a phone, a tablet and a computer

## How to use it

1. Open the website, choose a user category and press **Fill in a sample account**.
2. Sign in as a **Food and Beverage Business**, then open **Donation** and press **Add List**.
3. Log out from **Profile** and sign in as an **Individual Volunteer** to join the donation.
4. Sign in as the **Food Bank** or the **Admin** to see the activity.

## What is new in this version

The first version was a Windows program made with Visual Basic .NET and a Microsoft Access database. This version keeps its screens, colours, pictures and wording, with small spelling corrections.

- **Added:** Phone and tablet layouts, keyboard control, clear messages for wrong input and sample accounts.
- **Corrected:** Passwords are no longer saved as plain text. A donation can only be joined once, and expired food is no longer offered to volunteers.
- **Removed:** Uploads of identity documents and card details. The app uses sample files and a sample card instead.

## Important notes

- This is a demonstration. No real food is collected, and no real payment is made.
- Please do not enter real personal, bank or card details. Use a made-up email address and password.
- All people, businesses, food banks and donations are invented.
- Your changes are saved in **one browser on one device**. Clearing the browser data removes them, and different people do not see each other's changes.

## Project structure

| Section | File Location |
| --- | --- |
| Colours and layout | `css/app.css` |
| Rules for donations and forms | `js/rules.js` |
| Sample data and saving | `js/data.js` |
| Screens and buttons | `js/app.js` |
| Menu icons | `js/icons.js` |
| Pictures and animations | `img/` |
| Tests | `tests/` |

## Run the project locally

**Requirements:** Node.js 22 or newer.

```bash
git clone https://github.com/Scarlet-Rave/ResQ-Surplus-Food-Redistribution.git
cd ResQ-Surplus-Food-Redistribution
npm start
```

Then open http://localhost:4770 in your browser. Run `npm test` to test the rules.

To test the pages as well, run `npm install` once and then `npm run test:browser`. This requires Google Chrome.

Any change on the `main` branch updates the live website automatically.

**Built with:** HTML, CSS and JavaScript. Playwright is used for testing.

**Credits and usage:** The pictures and animations come from the original project. The [Alegreya Sans and Josefin Sans](fonts/FONT-LICENSES.txt) fonts are used under the SIL Open Font License. This project does not have an open-source license yet.
