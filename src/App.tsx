import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PublicRoute from "./routes/public.route";
import { lazy, Suspense } from "react";
import AuthLayout from "./components/common/AuthLayout";
import Error from "./components/common/Error";
import NotFound from "./components/common/NotFound";


const Dashboard = lazy(() => import("./views/Dashboard"));

const withSuspense = (Component: any) => (
  <Suspense fallback={<>
    loading...
  </>}>
    <Component />
  </Suspense>
);

const withAuthSuspense = (Component: any) => (
  <Suspense fallback={<>
    loading...
  </>}>
    <Component />
  </Suspense>
);

const authRoutes: any[] = [
  {
    element: <AuthLayout />,
    errorElement: <Error />,
    children: [
      // {
      //   path: "/login",
      //   element: withAuthSuspense(LoginForm),
      // },
      // {
      //   path: "/forget-password",
      //   element: withAuthSuspense(ForgetPassword),
      // },
      // {
      //   path: "/reset-password/:id",
      //   element: withAuthSuspense(ResetPassword),
      // },
        {
        path: "/",
        element: withAuthSuspense(Dashboard),
      },
    ],
  },
  {
    element: <NotFound />,
    path: "*",
  },
];

const router = createBrowserRouter([
  // {
  //   element: (
  //     <GlobalProtectedRoute />
  //   ),
  //   errorElement: <Error />,
  //   children: adminOnlyRoutes,
  // },
  {
    element: (
      <PublicRoute />
    ),
    children: authRoutes,
  },
]);



const App = () => {
  return <RouterProvider router={router} />;
};

export default App;