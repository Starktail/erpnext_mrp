<div align="center" markdown="1">

<img src="erpnext_mrp/public/mrp-logo.png" width="80" />


# MRP Tools for ERPNext

**MRP (Material Requirements Planning) Tools for ERPNext**
![demo screenshot](docs/images/workbench_weeks.png)
</div>


### MRP Tools for ERPNext

[![CI](https://github.com/Starktail/erpnext_mrp/actions/workflows/ci.yml/badge.svg)](https://github.com/Starktail/erpnext_mrp/actions/workflows/ci.yml)
[![codecov](https://codecov.io/github/Starktail/erpnext_mrp/graph/badge.svg?token=95AOLS2KLR)](https://codecov.io/github/Starktail/erpnext_mrp)

MRP Tools for ERPNext


### License

MIT


### Features

- **BOM-Level Based Calculations**: The MRP engine correctly calculates demand for sub-assemblies and raw materials by exploding the Bill of Materials (BOM) for top-level items.
- **Time-Phased Planning Horizon**: View material requirements, inventory projections, and suggested orders across a configurable look-ahead period, presented in weekly buckets.
- **Demand from Multiple Sources**: Consolidates demand from both firm Sales Orders and user-defined MRP Forecasts.
- **Interactive MRP Workbench**: A modern, grid-based interface to visualize the complete MRP plan, identify potential shortages, and take action.
- **Automated Material Request Generation**: Select suggested orders directly from the workbench to create Purchase-type Material Requests, grouped by supplier.
- **Reorder Urgency**: Shows how long remains before each item must be ordered, and flags the orders that are already late because their lead time extends into the past.

### User documentation

📄 [MRP Tools for ERPNext Documentation](https://erpnext-mrp-docs.starktail.com/erpnext_mrp_introduction)

### Installation

You can install this app using the [bench](https://github.com/frappe/bench) CLI:

```bash
cd $PATH_TO_YOUR_BENCH
bench get-app $URL_OF_THIS_REPO --branch develop
bench install-app erpnext_mrp
```

### Development

#### Frappe UI

The frontend was cloned using [frappe-ui-starter](https://github.com/netchampfaris/frappe-ui-starter):
```shell
cd apps/erpnext_mrp
npx degit netchampfaris/frappe-ui-starter frontend
cd frontend
yarn
yarn dev --host
```

In a development environment, you need to put the below key-value pair in your site_config.json file:
```
"ignore_csrf": 1
```
This will prevent CSRFToken errors while using the vite dev server. In production environment, the csrf_token is attached to the window object in index.html for you.

The Vite dev server will start on the port 8080. This can be changed from vite.config.js. The development server is configured to proxy your frappe app (usually running on port 8000). If you have a site named todo.test, open http://todo.test:8080 in your browser. If you see a button named "Click to send 'ping' request", congratulations!

If you notice the browser URL is /frontend, this is the base URL where your frontend app will run in production. To change this, open src/router.js and change the base URL passed to createWebHistory.


#### Tests

To run unit tests:

```shell
bench --site test_site run-tests --app erpnext_mrp --coverage
```

UI tests are [Playwright](https://playwright.dev) end-to-end tests that drive the built frontend against a real site. They live in `e2e/`:

| Path | What it holds |
| --- | --- |
| `e2e/tests/` | The specs. `auth.setup.ts` logs in once and saves the session for the rest. |
| `e2e/pages/` | Page objects, which hold the selectors of a screen. |
| `e2e/media/` | The scripts that write the documentation screenshots and the showcase recording. |

Install the runner and a browser once:

```shell
cd apps/erpnext_mrp
yarn install --ignore-scripts
npx playwright install --with-deps chromium
```

The tests need a site with the app installed, built assets and the demo data:

```shell
bench build --app erpnext_mrp  # only after frontend changes
bench --site test_site execute erpnext_mrp.demo.seed
BASE_URL=http://test_site:8000 yarn test:e2e
```

`BASE_URL` defaults to `http://test_site:8000`. The login defaults to `Administrator` / `admin` and is overridable with `FRAPPE_USER` and `FRAPPE_PASSWORD`.

#### Demo data

`erpnext_mrp.demo.seed` creates a small bike workshop (items, multi-level BOMs, stock, purchase and sales orders, forecasts) and runs MRP. It creates the data once; later calls only run MRP again. Use it on a development or test site only.

#### Contributing

This app uses `pre-commit` for code formatting and linting. Please [install pre-commit](https://pre-commit.com/#installation) and enable it for this repository:

```bash
cd apps/erpnext_mrp
pre-commit install

#(optional) Run against all the files
pre-commit run --all-files
```

Pre-commit is configured to use the following tools for checking and formatting your code:

- ruff
- eslint
- prettier
- pyupgrade


We use [Semgrep](https://semgrep.dev/docs/getting-started/) rules specific to [Frappe Framework](https://github.com/frappe/frappe)
```shell
# Install semgrep
python3 -m pip install semgrep

# Clone the rules repository
git clone --depth 1 https://github.com/frappe/semgrep-rules.git frappe-semgrep-rules

# Run semgrep specifying rules folder as config 
semgrep --config=/workspace/development/frappe-semgrep-rules/rules apps/erpnext_mrp
```

#### Updating Documentation

For documentation, we use [vitepress](https://vitepress.dev/). You can run `yarn docs:dev` to preview the docs when applying changes.

The screenshots in `docs/images` and the showcase recording in `docs/showcase` are generated from the demo data, with the same environment variables as the UI tests:

```shell
yarn docs:screenshots
yarn docs:showcase
```

`yarn docs:showcase` writes `docs/showcase/erpnext_mrp_showcase.webm`. The `docs/showcase` folder is not tracked in git. To convert the recording to MP4, which is smaller and plays everywhere, use [ffmpeg](https://ffmpeg.org/):

```shell
cd docs/showcase
ffmpeg -y -i erpnext_mrp_showcase.webm -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -movflags +faststart erpnext_mrp_showcase.mp4
```

Both scripts blur the company name in the sidebar, see `e2e/media/privacy.ts`.

#### CI

This app can use GitHub Actions for CI. The following workflows are configured:

- CI: Installs this app, runs the unit tests, then seeds the demo data and runs the Playwright suite against the same bench. The Playwright HTML report is uploaded as a build artifact.
- Linters: Runs [Frappe Semgrep Rules](https://github.com/frappe/semgrep-rules) and [pip-audit](https://pypi.org/project/pip-audit/) on every pull request, as well as [Semgrep](https://semgrep.dev/docs/getting-started/)

