import Home from './Home.jsx';
import OrderRegister, { OrderRegisterError, OrderRegisterLoading, orderRegisterAction, orderRegisterLoader } from './OrderRegister.jsx';
import OrderStatus, { OrderStatusError, OrderStatusLoading, orderStatusLoader } from './OrderStatus.jsx';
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
  {
    path: 'order-status/:id',
    loader: orderStatusLoader,
    element: <OrderStatus />,
    errorElement: <OrderStatusError />,
    hydrateFallbackElement: <OrderStatusLoading />,
  },
  { path: '*', element: <Home /> },
];
