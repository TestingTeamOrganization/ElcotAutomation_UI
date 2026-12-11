# ELCOT Automation Framework Guide

Playwright + TypeScript end-to-end tests for the **ELCOT Management** app.
Target: `http://192.168.11.29:5175` (testing). Login: `/login`.

---

## 1. Folder structure

```
Elcot_Automation/
├── .env                      Local secrets and URLs (git-ignored, never commit)
├── .env.example              Template listing every variable the framework reads
├── .gitignore                Ignores node_modules, reports, and .env
├── Jenkinsfile               CI pipeline (Jenkins)
├── FrameworkGuide.md         This document
├── package.json              Dependencies and npm scripts
├── playwright.config.ts      Playwright settings, reporters, URLs, target selection
├── tsconfig.json            TypeScript settings
│
├── tests/                    All test code runs from here (testDir in config)
│   ├── specs/                Test specs, one folder per feature
│   │   └── login/
│   │       └── login.spec.ts         Login page tests
│   ├── fixture/              Shared setup injected into tests
│   │   ├── file/
│   │   │   └── fixtures.ts           Custom test + expect (pageManager, credentials)
│   │   └── test-data-management/
│   │       └── credentials.ts        Reads login data from environment variables
│   ├── example.spec.ts       Playwright sample (external site, not ELCOT)
│   └── seed.spec.ts          Empty seed used by the Playwright test generator
│
├── page-manager/
│   └── page-manager.ts       One object that gives tests access to every page object
│
├── page-object/              Page Object Model: one folder per screen or area
│   ├── utils/
│   │   └── base.page.ts      Base class all page objects extend
│   ├── login-page/
│   │   └── login.page.ts     Login screen: locators and actions
│   ├── menu-screen/          Reserved for the main menu (empty for now)
│   └── navigate-page/        Reserved for navigation helpers (empty for now)
│
├── helpers/
│   └── Test-Steps-Decorator.ts   @step decorator: wraps a method as a Playwright test.step
│
├── reporters/
│   └── custom-reporter.ts    Writes custom-report/index.html and results.json
│
├── specs/
│   └── README.md             Place for test plans (for the planner agent)
│
└── .github/                  GitHub Actions workflow and Copilot agent definitions
```

Folders that are empty today (`menu-screen`, `navigate-page`, `fixture/file` apart from `fixtures.ts`) are placeholders for the next screens. Git does not track empty folders, so they only appear once a file is added.

---

## 2. How the pieces connect

```
 .env / Jenkins credentials
          │
          ▼
 playwright.config.ts ── loads URLs, TARGET, HEADLESS ──► baseURL
          │
          ▼
 tests/fixture/file/fixtures.ts
   ├─ credentials  ◄── tests/fixture/test-data-management/credentials.ts
   └─ pageManager  ◄── page-manager/page-manager.ts
                          └─ loginPage ◄── page-object/login-page/login.page.ts
                                             └─ extends page-object/utils/base.page.ts
          │
          ▼
 tests/specs/login/login.spec.ts   (imports test/expect from fixtures.ts)
```

- **Specs** describe what to check. They should not contain raw selectors.
- **Page objects** hold locators and actions for one screen.
- **Page manager** creates the page objects for a test, so a spec only asks for `pageManager.loginPage`.
- **Fixtures** provide shared data and objects. Tests get them by name in their parameters.

---

## 3. Configuration and environment variables

All configuration comes from environment variables. Nothing is hardcoded in the framework.

| Variable | Required | Purpose | Example |
|---|---|---|---|
| `TESTING_URL` | yes | Testing environment base URL | `http://192.168.11.29:5175` |
| `LIVE_URL` | yes | Live environment base URL | `http://<live-host>:<port>` |
| `LOGIN_URL` | no (default `/login`) | Login path | `/login` |
| `TARGET` | no (default `testing`) | `testing` or `live`: which URL is used as baseURL | `testing` |
| `HEADLESS` | no | `true` = no browser window (Jenkins). `false` = watch the browser | `false` |
| `APP_USERNAME` | yes | Application login username | |
| `APP_PASSWORD` | yes | Application login password | |
| `VERIFICATION_CODE` | no | Not used by the login flow. `LoginPage.captcha()` reads the code shown on screen | |

**Local:** copy `.env.example` to `.env` and fill it in. `.env` is git-ignored.

**Jenkins:** the pipeline reads `elcot-app-username` and `elcot-app-password` from the Jenkins credential store and sets them as environment variables. No `.env` file is created on the agent.

If a required variable is missing, the run stops with a message naming it: `TESTING_URL` and `LIVE_URL` stop the run at startup, and `APP_USERNAME` / `APP_PASSWORD` stop the test that needs them.

---

## 4. Running the tests

```bash
npm install
npx playwright install chromium     # one time, or: npm run browsers

npm test                            # all tests
npm run test:login                  # login specs only
npx playwright test --headed        # watch the browser (HEADLESS=false)
npx playwright test -g "empty submit"   # single test by name
TARGET=live npx playwright test     # against live (PowerShell: $env:TARGET="live")

npm run report                      # open the built-in HTML report
```

### Reports

| Output | Location | Notes |
|---|---|---|
| Playwright HTML | `playwright-report/` | Built-in. `npm run report` opens it |
| Custom QA report | `custom-report/index.html` | Pass/fail summary table, with `results.json` |
| Allure | `allure-results/` | Needs the Allure command-line tool to render (`npx allure serve allure-results`) |
| Traces, screenshots, videos | `test-results/` | Kept on failure |

---

## 5. Writing tests

### 5.1 Add a page object

1. Create `page-object/<screen-name>/<screen>.page.ts`.
2. Extend `BasePage` and take `Page` in the constructor.
3. Put locators in the constructor as `readonly` fields. Prefer `getByRole`, `getByLabel`, and `getByText`.
4. Put actions in methods. Mark them with `@step` so they show as steps in the report.
5. Register it in `page-manager/page-manager.ts`.

```ts
import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../utils/base.page';
import { step } from '../../helpers/Test-Steps-Decorator';

export class OrdersPage extends BasePage {
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Orders' });
  }

  @step
  async verifyLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }
}
```

### 5.2 Add a spec

1. Create `tests/specs/<feature>/<feature>.spec.ts`.
2. Import `test` and `expect` from the fixtures file, **not** from `@playwright/test`:

```ts
import { test, expect } from '../../fixture/file/fixtures';

test('orders page loads', async ({ pageManager }) => {
  await pageManager.loginPage.open();
  // ...
});
```

### 5.3 Skip a test with a reason

Use `test.skip(condition, 'reason')` inside the test. The reason shows in the report.

### 5.4 Test data

- Login data: `tests/fixture/test-data-management/credentials.ts`.
- Add other test data as more files in that folder. Read secrets from environment variables, never from the code.

---

## 6. Jenkins

The `Jenkinsfile` at the root defines these stages:

1. **Install:** `npm ci`
2. **Browsers:** installs Chromium
3. **Test:** runs `npx playwright test`, with secrets from the credential store
4. **Post:** archives `playwright-report/` and `custom-report/`

**Parameters**

- `TARGET`: `testing` or `live`
- `TEST_PATH`: optional spec or folder, e.g. `tests/specs/login`

**One-time Jenkins setup**

1. Add two *Secret text* credentials: `elcot-app-username` and `elcot-app-password`.
2. Make sure the agent has Node.js 20 or newer and can reach `192.168.11.29`.
3. Create a *Pipeline* job pointing at this repository. It uses the `Jenkinsfile` at the root.

**Agent OS:** the pipeline runs `sh` on Linux and `bat` on Windows automatically.

**Live URL:** `LIVE_URL` in the Jenkinsfile is a placeholder set to the testing URL. Replace it with the real live URL.

---

## 7. Known gaps and open items

| # | Item | Impact | What is needed |
|---|---|---|---|
| 1 | **Login has a security verification code** (shown on screen, must be typed in). `LoginPage.captcha()` reads it from the page and enters it | Every sign-in test depends on this read. If the app changes the captcha markup (`.captcha-code`, `input[placeholder="Enter code"]`), sign-in breaks | Confirm with the app team that automated logins on the testing environment are allowed. Ask for a test-mode bypass if they are not |
| 2 | Live URL not provided | `LIVE_URL` uses the testing URL | Real live URL in `.env` and in the Jenkinsfile |
| 3 | Dashboard and menu not yet mapped | `menu-screen` and `navigate-page` are empty | Log in once and record the post-login screens |
| 4 | `.github/workflows/playwright.yml` has no environment variables | GitHub Actions run fails at startup (missing `TESTING_URL`). The Jenkins pipeline is unaffected | Either add the variables as GitHub secrets or remove the workflow if Jenkins is the only CI |
| 5 | `tsconfig.json` path aliases (`@pages/*`, `@utils/*`, …) point to folders that do not exist | No effect today, since no file uses them. Using an alias will fail | Use relative imports, or update the aliases to the real folders |
| 6 | `typescript` is not a dependency | `tsc --noEmit` cannot run from npm. Playwright still type-checks specs when they run | Add `typescript` to devDependencies if a standalone typecheck is wanted |
| 7 | Credentials were given in chat and written to `.env` | The password is now in plain text on this machine | Rotate the password if this was shared outside the team |

---

## 8. Conventions

- **Selectors:** role, label, and text first. Use CSS or XPath only when nothing else works.
- **Assertions:** live in specs or in page-object `verify*` methods, never in `login()`-style action methods.
- **No hardcoded URLs, usernames, or passwords.** Use `.env` or Jenkins credentials.
- **One spec file per feature.** One page object per screen.
- **Commit only** `.env.example`. Never `.env`.
