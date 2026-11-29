import Home from './Home.jsx';
import OrderRegister, { OrderRegisterError, OrderRegisterLoading, orderRegisterAction, orderRegisterLoader } from './OrderRegister.jsx';
import OrderRegisterSuccess from './OrderRegisterSuccess.jsx';

export const routes = [
  { path: '/', element: <Home /> },
  {
    path: 'order-register/:id',
    loader: orderRegisterLoader,
    action: orderRegisterAction,
    element: <OrderRegister />,
    errorElement: <OrderRegisterError />,
    hydrateFallbackElement: <OrderRegisterLoading />,
  },
  { path: 'order-register-success/:id', element: <OrderRegisterSuccess /> },
  { path: '*', element: <Home /> },
];
