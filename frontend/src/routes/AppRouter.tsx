import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout';
import PublicLayout from '../components/layout/PublicLayout';
import AdminMenuPage from '../pages/private/admin/AdminMenuPage';
import SubjectDelete from '../pages/private/admin/subjects/SubjectDelete';
import SubjectList from '../pages/private/admin/subjects/SubjectList';
import SubjectView from '../pages/private/admin/subjects/SubjectView';
import ContentPage from '../pages/public/ContentPage';
import NotFound from '../pages/public/NotFound';
import Home from '../pages/public/Home';
import Tournaments from '../pages/public/Tournaments';
import AdminLogin from '../pages/private/admin/AdminLogin';
import { AuthProvider } from '../context/AuthContext';
import RequireAdmin from './RequireAdmin';
import PageList from '../pages/private/admin/pages/PageList';
import PageEditor from '../pages/private/admin/pages/PageEditor';
import PageDelete from '../pages/private/admin/pages/PageDelete';
import PageView from '../pages/private/admin/pages/PageView';
import SubjectEditor from '../pages/private/admin/subjects/SubjectEditor';
import PageContainer from '../components/layout/PageContainer';
import { UserAuthProvider } from '../context/UserAuthContext';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import Invite from '../pages/public/Invite';
import UserLayout from '../components/layout/UserLayout';
import Overview from '../pages/private/user/Overview';
import MyTeams from '../pages/private/user/MyTeams';
import MyTournaments from '../pages/private/user/MyTournaments';
import CreateTeam from '../pages/private/user/CreateTeam';
import RequireUser from './RequireUser';
import AdminTeams from '../pages/private/admin/teams/AdminTeams';
import TournamentPage from '../pages/public/TournamentPage';
import AdminTournaments from '../pages/private/admin/tournaments/AdminTournaments';
import TournamentEditor from '../pages/private/admin/tournaments/TournamentEditor';
import TournamentDelete from '../pages/private/admin/tournaments/TournamentDelete';

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        element: <RequireUser />,
        children: [
          {
            path: 'dashboard',
            element: <UserLayout />,
            children: [
              { index: true, element: <Overview /> },
              { path: 'teams', element: <MyTeams /> },
              { path: 'tournaments', element: <MyTournaments /> },
              { path: 'create', element: <CreateTeam /> },
            ],
          },
        ],
      },
      {
        element: <PageContainer />,
        children: [
          { path: 'tournaments', element: <Tournaments /> },
          { path: 'tournaments/:id', element: <TournamentPage /> },
          { path: ':slug', element: <ContentPage /> },
          { path: 'login', element: <Login /> },
          { path: 'register', element: <Register /> },
          { path: 'invite/:token', element: <Invite /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    children: [
      { path: 'login', element: <AdminLogin /> },
      {
        element: <RequireAdmin />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <AdminMenuPage /> },
              // subjects route
              { path: 'subjects', element: <SubjectList /> },
              { path: 'subjects/SubjectNew', element: <SubjectEditor /> },
              { path: 'subjects/SubjectEdit/:id', element: <SubjectEditor /> },
              { path: 'subjects/SubjectView/:id', element: <SubjectView /> },
              { path: 'subjects/SubjectDelete/:id', element: <SubjectDelete /> },
              // pages route
              { path: 'pages', element: <PageList /> },
              { path: 'pages/new', element: <PageEditor /> },
              { path: 'pages/:id/edit', element: <PageEditor /> },
              { path: 'pages/:id', element: <PageView /> },
              { path: 'pages/:id/delete', element: <PageDelete /> },
              // teams route
              { path: 'teams', element: <AdminTeams /> },
              // tournaments route
              { path: 'tournaments', element: <AdminTournaments /> },
              { path: 'tournaments/new', element: <TournamentEditor /> },
              { path: 'tournaments/:id/edit', element: <TournamentEditor /> },
              { path: 'tournaments/:id/delete', element: <TournamentDelete /> },
            ],
          },
        ],
      },
    ],
  },
]);
const AppRouter = () => {
  return (
    <AuthProvider>
      <UserAuthProvider>
        <RouterProvider router={router} />
      </UserAuthProvider>
    </AuthProvider>
  );
};

export default AppRouter;
