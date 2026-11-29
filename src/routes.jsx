import Layout from './Layout.jsx';
import Home from './Home.jsx';

export const routes = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: '*', element: <Home /> },
    ],
  },
];
