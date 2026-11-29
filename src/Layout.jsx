import { Outlet } from 'react-router';

export default function Layout() {
  return (
    <div className="App">
      <nav className="navbar navbar-expand-lg navbar-light fixed-top">
        <div className="container">
          <span className="navbar-brand">Pigi</span>
        </div>
      </nav>
      <Outlet />
    </div>
  );
}
