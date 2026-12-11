# ElectroHub Admin Panel

ElectroHub Admin Panel is the administration interface for managing the ElectroHub electronics marketplace. It provides tools for monitoring sales, managing sellers and products, processing orders, reviewing financial activity, updating content, and configuring application settings.

## Features

- Dashboard with key marketplace metrics and charts
- Seller management
- Product catalog management
- Category management
- Order management
- Finance overview
- CMS management
- Application settings
- Admin login interface
- Responsive administration layout

## Tech Stack

- React 19
- TypeScript
- Vite
- React Router
- Ant Design
- Recharts
- Axios
- Day.js
- Lucide React

## Routes

| Route | Page |
| --- | --- |
| `/login` | Admin login |
| `/admin/dashboard` | Dashboard |
| `/admin/sellers` | Sellers |
| `/admin/categories` | Categories |
| `/admin/products` | Products |
| `/admin/orders` | Orders |
| `/admin/finance` | Finance |
| `/admin/cms` | CMS |
| `/admin/settings` | Settings |

Unknown routes redirect to `/admin/dashboard`.

## Requirements

- Node.js 18 or newer
- npm
- A running ElectroHub API, if API-backed features are being used

## Installation

From this directory:

```powershell
npm install
```

## Environment Variables

Create a `.env.local` file in the admin panel directory:

```env
VITE_API_BASE_URL=http://localhost:5239
```

Use `.env.example` for committed environment templates instead of adding real credentials or environment-specific values to Git.

## Development

Start the development server:

```powershell
npm run dev
```

Vite will print the local URL in the terminal, normally `http://localhost:5173`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check the project and create a production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

## Production Build

```powershell
npm run build
npm run preview
```

The generated production files are written to `dist/`.

## Project Structure

```text
src/
  components/       Reusable UI components
  layouts/          Application layouts
  pages/            Admin feature pages
  App.tsx           Application routes
  main.tsx          React entry point
```

## Repository

- GitHub: https://github.com/jayeshaswani67/ElectroHub
