# Intiva Web Application

This web application is made with JavaScript, Vue 3, and PrimeVue for UI.
It also uses state management with Pinia and API calls with axios.

## Summary

This application is a web app for Intiva, which is a platform for managing expenses, savings, and incomes.
So, it includes the following features:

- Categorization: Classify financial data with different categories created by the user.
- Family group management: Manage family financial data (expenses, incomes, and savings).
- Reporting and analytics: Generate reports and visualizations to analyze spending patterns, savings progress, and overall financial health.
- User management: Manage user accounts, including registration, authentication, and authorization.

## Technologies Used

For the development of this application, the following technologies were used:

### Main Stack

- JavaScript: The programming language used for the development of the app.
- Vue 3: A PWA framework for creating single pag web applications (SPA). It is also component-based.
- Pinia: Library for managing state inside the app.
- Vue-router: Library for managing routing in the app.
- Vue-18n: Internationalization library for Vue.js.
- Axios: Library for making HTTP requests.
- PrimeVue: A UI library for Vue.js.

### Approaches and Patterns

- MVC (Model-View-Controller): The application is structured following the MVC pattern.
- Domain-Driven Design (DDD): The application is designed using DDD principles, focusing on the core domain and its logic.
- Layered Architecture: The application is organized into layers, such as the domain layer, infrastructure layer, application layer, and presentation layer, to separate concerns and improve maintainability.
- Assembler Pattern: Used for encapsulating data for making requests to the API.

## Documentation

The project includes basic documentation and is available in the `docs` folder. It includes:

- C4 Model Software Architecture Diagrams: includes context, container, and component level diagrams to provide an overview of the system architecture and its components.
- Class Diagrams: it includes class diagrams to illustrate the structure of the codebase and the relationships between classes.
## Running and Deployment

The app talks to the Intiva API Gateway deployed on AWS (`https://intiva-g3.duckdns.org`). The browser always calls `/api/v1/...` on the app's own origin, and that path is forwarded to the gateway:

- **Vercel:** `vercel.json` rewrites `/api/*` to the gateway and sends every other route to `index.html`, so refreshing a page such as `/analytics` works.
- **Local development:** `pnpm install` and `pnpm dev`. The Vite dev server proxies `/api` to the gateway (`API_PROXY_TARGET` overrides the target).

Because the requests stay on the same origin, the browser does not send CORS preflight requests, which the gateway does not answer. No environment variable is required; `.env.example` lists the optional development overrides. Production always uses `/api/v1`, even if an old `VITE_API_BASE_URL` or `VITE_API_PATH` remains in the Vercel dashboard. Remove those obsolete variables to keep the dashboard aligned with the code.

### Release 2.1.0

This release integrates Camila's `fix` branch through `develop` into `main`, preserving the existing web UI and connecting it to the AWS Gateway. Version metadata is available at `/version.json` after deployment. The web does not call Gemini directly or require its key.

In Vercel, connect `G3-Arquitectura-de-Software-Emergentes/intiva-web-application`, use `main` as the production branch and the repository root as the root directory. Build settings are defined in `vercel.json`: Vite, `pnpm install --frozen-lockfile`, `pnpm build`, and `dist`. Redeploy after changing the repository connection or environment variables. Verify `/version.json`, a refreshed nested route, and `/api/v1/users/me` (401 without a session) before testing sign-in and the authenticated dashboard.

Known backend limitations: marking a notification as read is local to the current page, and signing in with an unknown email can return 500 instead of 401. A production build alone does not verify dashboard data, report downloads, or family membership; those require an authenticated functional test against the deployed Gateway.
