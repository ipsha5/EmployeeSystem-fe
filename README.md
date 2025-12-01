## Employee Management System – Frontend (`EmployeeSystem-fe`)

**Backend GitHub repo** (for reference):  
`https://github.com/ipsha5/EmployeeSystem-be`

> Replace the URL above with your actual backend GitHub repository link.

### Overview

This is the **React + Vite frontend** for the Employee Management System.  
It provides a web interface for:

- **Admin authentication** and secure access to the dashboard
- **Employee management** (list, view, create, update, delete)
- **Departments, categories, and settings** management UI
- **Protected routes** for authenticated users only

The app consumes the APIs from the Node.js/Express backend.

### Tech Stack

- **React** (with functional components & hooks)
- **Vite** for bundling and dev server
- **React Router**-style routing (custom `ProtectedRoute` component)
- **CSS** modules (`App.css`, `dashboard.css`, `style.css`) for styling

### Project Structure (simplified)

```text
EmployeeSystem-fe/
  src/
    main.jsx            # React entry, renders <App />
    App.jsx             # App routes
    App.css
    index.css
    Components/
      DashboardLayout.jsx
      Dashboard.jsx
      Login.jsx
      Register.jsx
      Employees.jsx
      AdminList.jsx
      Departments.jsx
      Categories.jsx
      Settings.jsx
      Home.jsx
      NotFound.jsx
      ProtectedRoute.jsx
      dashboard.css
      style.css
  public/
    images/
      business-background.jpg
```

### Getting Started

#### 1. Install dependencies

From the `EmployeeSystem-fe` folder:

```bash
npm install
```

#### 2. Configure API base URL

By default, the backend listens on `http://localhost:3000`.  
Make sure your API calls in components (e.g. `Login`, `Employees`, `Dashboard`) are pointing to the correct backend URL, for example:

```js
fetch('http://localhost:3000/auth/adminlogin', {
  method: 'POST',
  credentials: 'include', // IMPORTANT for cookies/JWT
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
```

If you externalize the base URL, consider adding something like `VITE_API_BASE_URL` in a `.env` file and using `import.meta.env.VITE_API_BASE_URL` in your code.

#### 3. Run the development server

```bash
npm run dev
```

The app will usually be available at:  
`http://localhost:5173`

### Build for production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

### Features (high-level)

- **Authentication**
  - Admin login (with backend JWT/cookie)
  - Optional employee login (depending on usage)
- **Dashboard**
  - Overview cards and quick stats (depending on your implementation)
- **Employees**
  - List, search, and manage employees
  - View detailed employee profile pages
- **Departments & Categories**
  - Manage categories and groupings for employees
- **Settings**
  - Admin-level configuration UI (as implemented)

### Routing & Protection

- Uses a `ProtectedRoute` component to guard routes that require authentication.
- Redirects unauthenticated users to the `Login` page.
- Works together with the backend’s cookie-based JWT authentication; ensure `credentials: 'include'` is set on all authenticated requests.

### Styles & UI

- Layout and dashboard styles are defined in:
  - `dashboard.css`
  - `style.css`
  - `App.css` / `index.css`
- The `business-background.jpg` image in `public/images/` is used for visual polish (e.g., landing/auth pages).

### Scripts (from `package.json`)

- **`npm run dev`** – start Vite dev server.
- **`npm run build`** – build for production.
- **`npm run preview`** – preview the production build.

### License

Add your preferred license here (e.g., MIT) if you plan to share this publicly.
