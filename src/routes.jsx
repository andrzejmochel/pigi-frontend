import Layout from './Layout.jsx';
import Home from './Home.jsx';
import OrderRegisterSuccess from './OrderRegisterSuccess.jsx';

export const routes = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'order-register-success/:id', element: <OrderRegisterSuccess /> },
      { path: '*', element: <Home /> },
    ],
  },
];
