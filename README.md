<p align="center">
  <a href="https://www.gsocorganizations.dev">
    <img alt="GSoC Organizations" src="./public/images/logo.png" width="60" />
  </a>
</p>
<h1 align="center">
  GSoC Organizations
  <br>
  <center>
  <img src="https://github.com/nishantwrp/gsoc-organizations/workflows/Lint%20checks/badge.svg">
  <img src="https://madewithlove.now.sh/in" alt="Made with love in India">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat">
  <img src="https://img.shields.io/github/license/nishantwrp/gsoc-organizations">
  <a title="MadeWithReactJs.com Shield" href="https://madewithreactjs.com/p/gsoc-organizations/shield-link"> <img src="https://madewithreactjs.com/storage/repo-shields/2858-shield.svg"/></a>
  </center>
</h1>

A site for viewing and analysing the info of the organizations participating in [Google Summer of Code](https://summerofcode.withgoogle.com/) and filtering them by various factors like years of participation, categories, technologies, and topics.

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router, Static Export) + React 19 + TypeScript - Frontend framework generating the static site (`out/`).
- [Redocly CLI](https://redocly.com/docs/cli/) - Generates the static OpenAPI documentation (`api-dist/`).
- [Vitest](https://vitest.dev/) + Testing Library - Unit and component test suite.

## 🛠️ Local Development

```bash
yarn install
yarn dev
```

Useful scripts:

- `yarn dev` - Start the local Next.js development server.
- `yarn build` - Build the static export into `out/` and stamp `out/sw.js` with a content hash.
- `yarn test` - Run the Vitest suite (data compilation, frontend utilities, UI flows, and PWA update checks).
- `yarn validate-data` - Verify `config/program.json`, dataset schemas, and `programStage` consistency.
- `yarn typecheck` - Run TypeScript checks (`tsc --noEmit`).
- `yarn lint` / `yarn lint:eslint` - Check Prettier formatting and ESLint rules.
- `make api` - Build the static JSON API and Redoc documentation into `api-dist/`.

## 📅 Yearly Program Updates

Annual GSoC lifecycle state is centralized in [`config/program.json`](./config/program.json):

- `currentYear` - Active GSoC cycle year (e.g., `2027`).
- `programStage` - One of:
  - `"programAnnounced"` - New cycle announced, orgs not yet published.
  - `"orgsAnnounced"` - Orgs announced, projects not yet published (shows participating callout and excludes the unannounced year from project history/chart).
  - `"projectsAnnounced"` - Accepted projects published for `currentYear`.
  - `"programFinished"` - Program cycle concluded.
- `notification` - Banner visibility and structured link segments shown at the top of the home page.

When adding a new year's JSON file to `api/data/<year>.json`, `api/compile-data.js` auto-discovers it. Run `yarn validate-data` and `yarn test` after updating `config/program.json` or `api/data/`.

## 💫 Deployment Status

This repository powers two separate Netlify sites:

#### Main Site (`www.gsocorganizations.dev`)

- Build command: `yarn build`
- Publish directory: `out`

<a href="https://app.netlify.com/sites/gsoc-organizations/deploys"><img src="https://api.netlify.com/api/v1/badges/71cda104-920e-48f6-aa35-5c7c63655261/deploy-status"></a>

#### API docs (`api.gsocorganizations.dev`)

- Build command: `make api`
- Publish directory: `api-dist`

<a href="https://app.netlify.com/sites/gsoc-organizations-api/deploys"><img src="https://api.netlify.com/api/v1/badges/15064b7c-f1e9-43cd-8c7e-a3709214d21e/deploy-status"></a>

## 🚀 Contributing

Contributions are most welcome in this project be it reporting an issue or sending a pull request.

Some of the things you could help with currently are -

1. **Improving custom filters**

   The data displayed is scraped from the official [GSoC Archive](https://summerofcode.withgoogle.com/archive). There may be some errors in the data. To tackle that custom filters are applied on the data which are defined in [api/filters](https://github.com/nishantwrp/gsoc-organizations/tree/master/api/filters). The filters can be improved a lot.

   Example 1 - There may be duplicate organizations on the site which is due to them having different names. To tackle them you can add filters in [api/filters/name-filters.js](https://github.com/nishantwrp/gsoc-organizations/blob/master/api/filters/name-filters.js).

   Example 2 - Some technologies are also modified because they may have some spelling mistakes or for the sake of better filtering. You can see that in [api/filters/technology-filters.js](https://github.com/nishantwrp/gsoc-organizations/blob/master/api/filters/technology-filters.js). For instance we have broken down `javascript/html/css` technology to `javascript`, `html` and `css`.

   The other filters also work in same way. It would be great if you can contribute to these filters in case you see any scope of improvement.

2. **Improving UI / UX**

   PRs that improve the UI / UX are greatly appreciated.

3. **Adding features**

   If you can think of feature which would help make the site better for people interested in Google Summer of Code, feel free to open an issue for discussion over that feature.
