# Excel Expert Final Test: Setup Guide

This guide takes about 20–30 minutes the first time. You don't need any programming experience; just follow the steps in order.

**How it works:** students take the test on a website (GitHub Pages). When they submit, their answers go to a small Google program (Apps Script) attached to your Google Sheet. That program checks the answers against the answer key, which only it can see, and writes the grade into the sheet. Students never see their score or the correct answers.

---

## ⚠️ Important: which files go where

| File | Where it goes | Public? |
|---|---|---|
| `index.html`, `style.css`, `app.js`, `questions.js`, `config.js` | **GitHub** (the website) | Yes: anyone can read them |
| `apps-script/Code.gs` | **Google Apps Script only** | No: it contains the **answer key** |
| `QUESTIONS.md` | **Keep it on your computer** | No: it contains the **answers** |
| `README.md` | GitHub (optional) | Harmless |

> 🚫 **Never upload `Code.gs` or `QUESTIONS.md` to GitHub.** A GitHub Pages site is public, so students could open those files and read the answers.

---

## Step 1: Create the Google Sheet and paste the code

1. Go to <https://sheets.google.com> and create a **blank spreadsheet**. Give it a name, for example *Excel Final Test – Grades*.
2. In the menu, click **Extensions → Apps Script**. A new tab opens with a code editor.
3. In the editor, **delete everything** in the file `Code.gs`.
4. Open `apps-script/Code.gs` from this project (in Notepad, TextEdit or any text editor), **select all, copy**, and **paste** it into the editor.
5. Click the 💾 **Save** icon.
6. At the top, choose the function **`setup`** in the drop-down list and click **▶ Run**.
   - Google will ask for permission: click **Review permissions**, choose your account, then **Advanced → Go to (project name) (unsafe) → Allow**.
     (It says "unsafe" only because you wrote the script yourself and Google hasn't reviewed it.)
   - Go back to your sheet. You should now see three tabs: **Results**, **Details** and **Started**.

## Step 2: Publish the script as a Web App

1. In the Apps Script editor, click **Deploy → New deployment**.
2. Click the ⚙️ gear next to "Select type" and choose **Web app**.
3. Fill in:
   - Description: `Final test`
   - **Execute as: Me**
   - **Who has access: Anyone**
4. Click **Deploy** (allow the permissions again if asked).
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.

> "Anyone" is needed so students can send their answers without logging in to Google. They still **cannot** open or see your sheet.

**Quick check:** paste the URL into your browser. You should see:
`{"ok":true,"service":"Excel Expert Final Test"}`

## Step 3: Put the URL in `config.js`

Open `config.js` in a text editor and paste your URL between the quotes:

```js
SCRIPT_URL: "https://script.google.com/macros/s/AKfy…/exec",
```

Save the file.

## Step 4: Put the website on GitHub Pages

1. Create a free account at <https://github.com> if you don't have one.
2. Click **+ → New repository**. Give it a name (for example `excel-final-test`), choose **Public**, and click **Create repository**.
3. Click **uploading an existing file**. Drag in **only these 5 files**:
   `index.html`, `style.css`, `app.js`, `questions.js`, `config.js`
   (Do **not** upload `apps-script/` or `QUESTIONS.md`.)
4. Click **Commit changes**.
5. Go to **Settings → Pages**. Under "Build and deployment", choose **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, and click **Save**.
6. Wait 1–2 minutes and refresh the page. Your link appears at the top:
   `https://YOUR-USERNAME.github.io/excel-final-test/`

Give this link to your students.

> Tip: before class, take the test yourself with a fake ID such as `TEACHER1`, then check that a row appears in **Results**. Afterwards, clear the data (step 7).

---

## Step 5: Daily controls

All of these are in `config.js`. To change something, edit the file **on GitHub**: open the file, click the ✏️ pencil, change the value, then click **Commit changes**. The website updates within 1–2 minutes. Students who already have the page open should refresh.

### Open or close the test
```js
TEST_OPEN: true    // students can start
TEST_OPEN: false   // students see "The test is not open yet."
```
Students who are already taking the test can still finish and submit it when you close it.

### Change the time limit
1. In `config.js`: `TIME_LIMIT_MINUTES: 45,`
2. In `Code.gs` (Apps Script): `var TIME_LIMIT_MINUTES = 45;` → **Save**, then **re-deploy** (see step 6).

Change it in **both** places. Code.gs uses its own number to mark late submissions. If the two numbers are different, on-time students may be flagged as "LATE".

### Edit the answer key
In Apps Script, look for `ANSWER_KEY` near the top of `Code.gs`:
```js
A01: { type: "mc", correct: "b" },                           // multiple choice: option letter
A03: { type: "short", accepted: ["MAXIFS", "MAXIFS()"] },    // short answer: list of accepted answers
```
- For multiple choice, the letters are the **original** letters a–d from `QUESTIONS.md`. Students see the options in a shuffled order, but grading always uses these fixed letters.
- For short answers, add any spelling you want to accept. Upper/lower case, spaces and a leading `=` are ignored automatically.
- After editing: **Save → re-deploy** (step 6). If you change the key after students have submitted, existing rows are **not** re-graded.

To change a question's **text**, edit `questions.js` on GitHub. Don't change the `id` values (`A01`…`B08`).

## Step 6: Re-deploy Apps Script after ANY edit to Code.gs

Saving isn't enough. The Web App URL keeps running the **old** version until you publish a new one:

1. **Deploy → Manage deployments**.
2. Click the ✏️ **Edit** pencil (top right).
3. In **Version**, choose **New version**.
4. Click **Deploy**.

The URL stays the same, so you don't need to change `config.js`.
(Don't use "New deployment" for this, because that creates a **different** URL.)

## Step 7: Clear the data after a practice run

In your Google Sheet, use the menu **Excel Test → Clear ALL test data…** and confirm.
(If the menu doesn't appear, reload the sheet.)
This empties **Results**, **Details** and **Started**, so the same Student IDs can take the test again.

If a single student needs to retake the test, delete their row in **Results** *and* in **Started**.
Students who already submitted on a shared computer: press **Next student on this computer** on the confirmation screen, or just let the next student use the same page.

---

## Reading your results

**Results**: one row per student.

| Column | Meaning |
|---|---|
| Score (/100) | 5 points per correct answer |
| Correct (/20) | number of correct answers |
| Minutes used | from the moment they pressed *Start test* (server clock) until submission |
| Tab switches | how many times they left the test tab (recorded only, never blocked) |
| Late flag | `OK`, or `LATE (x min)` if it arrived more than 2 minutes after the time limit. `CHECK: no start record` means the submission didn't come through the normal start screen (worth a look). |

**Details**: one row per student, with each question's answer and ✓/✗, **listed by question ID** (A01…B08, not the shuffled order). This shows which questions the class found difficult. For multiple choice, the answer is the original option letter from `QUESTIONS.md`.

**Started**: everyone who pressed *Start test*, with the server time. Someone listed here but not in Results started the test but never submitted it.

---

## What students experience

- They enter their Student ID, full name and group. The site checks with your sheet whether that ID has already submitted; if so, it **blocks** them.
- They get 20 questions in a **random order**, with the options shuffled. They can go back and forth and see which questions are answered.
- The timer keeps running if they **refresh** the page or close and reopen it. If they start again on another device with the same ID, the timer continues from their first start.
- At 0:00 the test is **submitted automatically**.
- If the internet fails while they submit, their answers stay saved in the browser, and they see a **Retry submit** button (the page also retries by itself when the connection returns). Answers are never lost.
- After submitting they only see: *"Your test has been submitted. Thank you."*

---

## Optional: practice on your own computer (MOCK mode)

You can try the whole test without Google Sheets:

1. In `config.js`, set `SCRIPT_URL: "MOCK"`.
2. In the project folder, run `python3 -m http.server 8000`, then open <http://localhost:8000>.
3. A purple **MOCK MODE** banner appears. Nothing is graded or saved to a sheet.
   - Add `?mockfail=1` to the address to simulate a broken connection (the Retry button appears). Use `?mockfail=0` to turn it off again.
   - Add `?mockreset=1` to clear all practice data.

**Remember to put the real URL back before uploading `config.js` to GitHub.**

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Students see "The test is not ready" | `SCRIPT_URL` in `config.js` is still the placeholder text, or it isn't a `script.google.com` URL. |
| "Could not connect to the test server" | Open the Web App URL in your browser (step 2 check). If it asks you to log in, re-deploy with **Who has access: Anyone**. |
| You changed Code.gs but nothing changed | You forgot to re-deploy with **New version** (step 6). |
| Everyone is flagged LATE | `TIME_LIMIT_MINUTES` is different in `config.js` and `Code.gs`. |
| Changes to config.js don't show | Wait 2 minutes, then refresh with **Ctrl+F5** (Windows) or **Cmd+Shift+R** (Mac). |
