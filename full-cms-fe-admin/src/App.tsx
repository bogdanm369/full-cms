import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import ArticlesPage from './pages/ArticlesPage';
import ArticleEditPage from './pages/ArticleEditPage';
import PagesPage from './pages/PagesPage';
import PageEditPage from './pages/PageEditPage';
import CategoriesPage from './pages/CategoriesPage';
import UsersPage from './pages/UsersPage';
import UserEditPage from './pages/UserEditPage';
import { isAdmin } from './keycloak';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/articles/new" element={<ArticleEditPage />} />
        <Route path="/articles/:id" element={<ArticleEditPage />} />
        <Route path="/pages" element={<PagesPage />} />
        <Route path="/pages/new" element={<PageEditPage />} />
        <Route path="/pages/:id" element={<PageEditPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        {isAdmin() && (
          <>
            <Route path="/users" element={<UsersPage />} />
            <Route path="/users/new" element={<UserEditPage />} />
            <Route path="/users/:id" element={<UserEditPage />} />
          </>
        )}
        <Route path="*" element={<p className="muted">Not found.</p>} />
      </Route>
    </Routes>
  );
}
