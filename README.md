# Bookshelf — Playwright Test Suite

<div align="center">

![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![CI](https://img.shields.io/badge/GitHub%20Actions-CI%2FCD-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Allure](https://img.shields.io/badge/Allure%20Report-GitHub%20Pages-orange?style=for-the-badge)
[![CI](https://github.com/thiago8rocha/bookshelf-playwright-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/thiago8rocha/bookshelf-playwright-tests/actions/workflows/playwright.yml)

**237 testes E2E, visual regression e acessibilidade para o sistema BookShelf**

[Setup](#setup) • [Execução](#running-tests) • [Estrutura](#structure) • [CI/CD](#cicd)

📊 **[Allure Report](https://thiago8rocha.github.io/bookshelf-playwright-tests/allure-report/)**

</div>

---

## About

Suite completa de testes automatizados construída com **Playwright + TypeScript** para o sistema BookShelf (frontend React + backend Node.js). Cobre autenticação, CRUD de livros, regressão visual multiplataforma, acessibilidade WCAG 2.1 e interceptação de rede — distribuídos em 237 testes rodando em Chromium, Firefox e Mobile Chrome.

---

## Stack

- **Playwright** — browser automation (Chromium, Firefox, Mobile Chrome)
- **TypeScript** — type-safe tests
- **axe-playwright** — automated accessibility (WCAG 2.1 AA)
- **Allure** — relatórios publicados no GitHub Pages
- **GitHub Actions** — CI pipeline com disparo manual por suite

---

## Structure

```
tests/
├── auth/           # Login, register, session, logout (81 testes)
├── books/          # Create, edit, delete, status, filtros, paginação, nota e anotações
├── dashboard/      # Stats, empty state, real-time updates, modo escuro
├── e2e/            # Full user journeys (6 testes)
├── network/        # Network interception — mock API, loading states, errors (14 testes)
└── visual/         # Screenshot regression + accessibility axe-core (58 testes)

helpers/
├── api.ts          # API helpers for test setup/teardown
└── pages.ts        # Page Object Model

fixtures/
└── index.ts        # Custom fixtures (authenticatedPage, cleanupBooks, etc.)
```

---

## Prerequisites

- Node.js 20+
- Backend running on `http://localhost:3000`
- Frontend running on `http://localhost:5173`

---

## Setup

```bash
npm install
npx playwright install --with-deps chromium firefox
cp .env.example .env
```

---

## Running Tests

```bash
# All tests
npm test

# Specific suites
npm run test:auth
npm run test:books
npm run test:dashboard
npm run test:e2e
npm run test:network
npm run test:visual

# By tag
npm run test:smoke      # Critical path only
npm run test:a11y       # Accessibility only

# Debug
npm run test:headed     # With browser visible
npm run test:debug      # Step-by-step debugger
npm run test:report     # Open HTML report

# Allure
npm run allure:generate
npm run allure:open
```

---

## Visual Regression

Os snapshots de baseline ficam em `tests/visual/visual.spec.ts-snapshots/`. Os baselines Linux (`*-linux.png`) pertencem ao CI: cada execução os regenera no Ubuntu e faz o commit `ci: update Linux visual snapshots [skip ci]`.

Não rode `npm run snapshots:update` (ou `--update-snapshots`) localmente: uma execução local no Linux grava os mesmos arquivos `*-linux.png` com fontes diferentes. Para ver um diff, rode `npm run test:visual` e abra o relatório (`npm run test:report`), ou rode os testes na imagem Docker `mcr.microsoft.com/playwright` com a mesma versão do `@playwright/test`, que renderiza de forma próxima ao CI.

---

## What Playwright Adds Beyond Robot Framework

| Feature | Robot | Playwright |
|---|---|---|
| Network interception | ❌ | ✅ Mock any API response |
| Visual regression | ❌ | ✅ toHaveScreenshot() |
| axe-core a11y engine | ❌ | ✅ Full WCAG scan |
| Request payload assertion | ❌ | ✅ Inspect what was sent |
| Loading state testing | ❌ | ✅ Delay/abort requests |
| Multi-context isolation | ❌ | ✅ Parallel browser contexts |
| localStorage inspection | ❌ | ✅ page.evaluate() |
| Video on failure | ❌ | ✅ Built-in |
| Trace viewer | ❌ | ✅ Full action trace |

---

## CI/CD

O pipeline está configurado em `.github/workflows/playwright.yml` e é acionado em:
- **Push ou Pull Request** para `main` / `master`
- **Disparo manual** via `workflow_dispatch` no GitHub Actions

### Disparo manual

Na aba **Actions** do repositório, selecione **Playwright Tests** → **Run workflow** para disparar a execução sem depender de commit.

Os testes rodam com o navegador em `pt-BR` (`locale` no `playwright.config.ts`), pois a aplicação segue o idioma do navegador.

### Disparo pelos repositórios da aplicação

Os repositórios [bookshelf-api](https://github.com/Tsundoku-books/bookshelf-api) e
[bookshelf-frontend](https://github.com/Tsundoku-books/bookshelf-frontend) têm o workflow **Run E2E Tests**
(*Actions → Run E2E Tests → Run workflow*), que dispara esta suíte (e/ou a outra) sem abrir este repositório.
Ele usa o secret `E2E_DISPATCH_TOKEN` (PAT com *Actions: read and write* neste repositório).

### Etapas do pipeline

1. Checkout (org `Tsundoku-books`) e build do backend e frontend
2. Execução dos testes não-visuais (auth, books, dashboard, e2e, network)
3. Geração e commit automático dos snapshots Linux (visual regression)
4. Execução dos testes visuais com comparação de snapshots
5. Geração do Allure Report (sempre, mesmo em caso de falha)
6. Deploy automático para GitHub Pages
7. Upload de artefatos — `allure-report` (30 dias) e `playwright-report` (14 dias)

📊 **[Ver Allure Report](https://thiago8rocha.github.io/bookshelf-playwright-tests/allure-report/)**

---

## Troubleshooting

**Snapshots divergindo entre local e CI**
- Os baselines `*-linux.png` são do CI e a renderização local usa outras fontes, então diferenças locais podem não ser regressões. Não atualize nem commite snapshots localmente.

**Testes visuais falhando após mudança de UI intencional**
- Faça commit e push só da mudança de UI ou de teste. O CI regenera os baselines Linux e depois roda a comparação visual.

**Playwright não encontra os browsers**
```bash
npx playwright install --with-deps chromium firefox
```

---

## Resources

- [Playwright Docs](https://playwright.dev/docs/intro)
- [axe-playwright](https://github.com/abhinaba-ghosh/axe-playwright)
- [Allure + Playwright](https://allurereport.org/docs/playwright/)
