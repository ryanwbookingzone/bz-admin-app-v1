import { Suspense, lazy } from 'react';
import type { PartialRouteObject } from 'react-router';
import { Navigate } from 'react-router-dom';
import AuthGuard from './components/AuthGuard';
import BrowseLayout from './components/BrowseLayout';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DocsLayout from './components/docs/DocsLayout';
import GuestGuard from './components/GuestGuard';
import LoadingScreen from './components/LoadingScreen';
import AddAddonItem from './pages/addons/AddonItemCreate';
import DealTagCreate from './pages/metatags/DealTagCreate';
import DealTagList from './pages/metatags/DealTagList';
// import MainLayout from './components/MainLayout';
import { ErrorBoundary } from 'react-error-boundary';



const ErrorHandler = ({ error }) => {
  return (
    <div role="alert">
      <p>An error occurred:</p>
      <pre>{error.message}</pre>
    </div>
  )
}

const Loadable = (Component) => (props) => (
  <Suspense fallback={<LoadingScreen />}>
    <ErrorBoundary FallbackComponent={NotFound}>
      <Component {...props} />
    </ErrorBoundary>
  </Suspense>
);

// Browse pages
const Browse = Loadable(lazy(() => import('./pages/browse/Browse')));
const BrowseButtons = Loadable(lazy(() => import('./pages/browse/BrowseButtons')));
const BrowseColors = Loadable(lazy(() => import('./pages/browse/BrowseColors')));
const BrowseDetailLists = Loadable(lazy(() => import('./pages/browse/BrowseDetailLists')));
const BrowseForms = Loadable(lazy(() => import('./pages/browse/BrowseForms')));
const BrowseGridLists = Loadable(lazy(() => import('./pages/browse/BrowseGridLists')));
const BrowseGroupedLists = Loadable(lazy(() => import('./pages/browse/BrowseGroupedLists')));
const BrowseInputs = Loadable(lazy(() => import('./pages/browse/BrowseInputs')));
const BrowseModals = Loadable(lazy(() => import('./pages/browse/BrowseModals')));
const BrowseTables = Loadable(lazy(() => import('./pages/browse/BrowseTables')));
const BrowseTypography = Loadable(lazy(() => import('./pages/browse/BrowseTypography')));

// Authentication pages
const Login = Loadable(lazy(() => import('./pages/authentication/Login')));
const PasswordRecovery = Loadable(lazy(() => import('./pages/authentication/PasswordRecovery')));
const PasswordReset = Loadable(lazy(() => import('./pages/authentication/PasswordReset')));
const PasswordCreate = Loadable(lazy(() => import('./pages/authentication/PasswordCreate')));
const Register = Loadable(lazy(() => import('./pages/authentication/Register')));
const VerifyCode = Loadable(lazy(() => import('./pages/authentication/VerifyCode')));

// Outlet pages
const Outlets = Loadable(lazy(() => import('./pages/outlets/Outlets')));
const OutletDetails = Loadable(lazy(() => import('./pages/outlets/OutletDetails')));
const OutletCreate = Loadable(lazy(() => import('./pages/outlets/OutletCreate')));
const OutletServiceDetails = Loadable(lazy(() => import('./pages/outlets/OutletServiceDetails')));
const ServicePlanCreate = Loadable(lazy(() => import('./pages/outlets/ServicePlanCreate')));
const ServicePlanEdit = Loadable(lazy(() => import('./pages/outlets/ServicePlanEdit')));
const MembershipPlanCreate = Loadable(lazy(() => import('./pages/outlets/MembershipPlanCreate')));
const MembershipPlanEdit = Loadable(lazy(() => import('./pages/outlets/MembershipPlanEdit')));

// Services Page
const Services = Loadable(lazy(() => import('./pages/service/Services')));

// Calendar Page
const Calendar = Loadable(lazy(() => import('./pages/calendar/Calendar')));

// Accounting Category Page
const AccountingCategory = Loadable(lazy(() => import('./pages/accounting/AccountingCategory')));
const AccountingCategoryCreate = Loadable(lazy(() => import('./pages/accounting/AccountingCategoryCreate')));
const AccountingCategoryEdit = Loadable(lazy(() => import('./pages/accounting/AccountingCategoryEdit')));

// Promocode Page
const PromoCode = Loadable(lazy(() => import('./pages/promocode/Promocode')));
const CreatePromoForm = Loadable(lazy(() => import('./pages/promocode/CreatePromoForm')));

// GiftCard Page 
const CreateGiftCard = Loadable(lazy(() => import('./pages/giftcards/CreateGiftCard')));
const GiftCards = Loadable(lazy(()=>import('./pages/giftcards/GiftCards')));

// Venue Detail Page
const AddVenue = Loadable(lazy(() => import('./pages/venueDetail/AddVenue')));

// Addons
const AddonList = Loadable(lazy(() => import('./pages/addons/AddonList')));
const AddonItemCreate = Loadable(lazy(() => import('./pages/addons/AddonItemCreate')));
const AddonItemEdit = Loadable(lazy(() => import('./pages/addons/AddonItemEdit')));

// Bookings Page
const Bookings = Loadable(lazy(() => import('./pages/bookings/Bookings')));
const BookingDetail = Loadable(lazy(() => import('./pages/bookings/BookingDetail')));
const BookingsTab = Loadable(lazy(() => import('./pages/checkin/BookingsTab')));
const Checkin = Loadable(lazy(() => import('./pages/checkin/Checkin')));

// Business pages

const Businesses = Loadable(lazy(() => import('./pages/businesses/Businesses')));
const BusinessCreate = Loadable(lazy(() => import('./pages/businesses/BusinessCreate')));
const BusinessDetails = Loadable(lazy(() => import('./pages/businesses/BusinessDetails')));

// Dashboard pages

const Account = Loadable(lazy(() => import('./pages/dashboard/Account')));
const MetaTag = Loadable(lazy(() => import('./pages/dashboard/MetaTag')));
const Plugin = Loadable(lazy(() => import('./pages/dashboard/Plugin')));
const Chat = Loadable(lazy(() => import('./pages/dashboard/Chat')));
const CustomerDetails = Loadable(lazy(() => import('./pages/dashboard/CustomerDetails')));
const CustomerEdit = Loadable(lazy(() => import('./pages/dashboard/CustomerEdit')));
const CustomerList = Loadable(lazy(() => import('./pages/dashboard/CustomerList')));
const InvoiceDetails = Loadable(lazy(() => import('./pages/dashboard/InvoiceDetails')));
const InvoiceList = Loadable(lazy(() => import('./pages/dashboard/InvoiceList')));
const OrderDetails = Loadable(lazy(() => import('./pages/dashboard/OrderDetails')));
const OrderList = Loadable(lazy(() => import('./pages/dashboard/OrderList')));
const Overview = Loadable(lazy(() => import('./pages/dashboard/Overview')));
const ProductCreate = Loadable(lazy(() => import('./pages/dashboard/ProductCreate')));
const ProductList = Loadable(lazy(() => import('./pages/dashboard/ProductList')));

// Docs pages

const Docs = Loadable(lazy(() => import('./pages/Docs')));

// Error pages

const AuthorizationRequired = Loadable(lazy(() => import('./pages/AuthorizationRequired')));
const NotFound = Loadable(lazy(() => import('./pages/NotFound')));
const ServerError = Loadable(lazy(() => import('./pages/ServerError')));

// Projects pages

const ProjectBrowse = Loadable(lazy(() => import('./pages/dashboard/ProjectBrowse')));
const ProjectCreate = Loadable(lazy(() => import('./pages/dashboard/ProjectCreate')));
const ProjectDetails = Loadable(lazy(() => import('./pages/dashboard/ProjectDetails')));

// Social pages

const SocialFeed = Loadable(lazy(() => import('./pages/dashboard/SocialFeed')));
const SocialProfile = Loadable(lazy(() => import('./pages/dashboard/SocialProfile')));

// Other pages

const Checkout = Loadable(lazy(() => import('./pages/Checkout')));
const Contact = Loadable(lazy(() => import('./pages/Contact')));
// const Home = Loadable(lazy(() => import('./pages/Home')));
const Pricing = Loadable(lazy(() => import('./pages/Pricing')));

//Associate
const Submissions = Loadable(lazy(() => import('./pages/Submissions')));

//User Access
const UserPermission = Loadable(lazy(() => import('./pages/dashboard/UserAccess')));
const UserAccessComponent = Loadable(lazy(() => import('./components/dashboard/UserAccess')));
const ListManager = Loadable(lazy(() => import('./components/dashboard/UserAccess/ListManager')));
const IframeReport = Loadable(lazy(() => import('./pages/dashboard/IframeReport')));

const routes: PartialRouteObject[] = [
  {
    path: 'authentication',
    children: [
      {
        path: 'login',
        element: (
          <GuestGuard>
            <Login />
          </GuestGuard>
        )
      },
      {
        path: 'login-unguarded',
        element: <Login />
      },
      {
        path: 'password-recovery',
        element: <PasswordRecovery />
      },
      {
        path: 'password-reset',
        element: <PasswordReset />
      },
      {
        path: 'password-reset/:detail',
        element: <PasswordCreate />
      },
      {
        path: 'register',
        element: (
          <GuestGuard>
            <Register />
          </GuestGuard>
        )
      },
      {
        path: 'register-unguarded',
        element: <Register />
      },
      {
        path: 'verify-code',
        element: <VerifyCode />
      }
    ]
  },
  {
    path: 'contact',
    element: <Contact />
  },
  {
    path: '/app',
    element: (
      <AuthGuard>
        <DashboardLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: "iframe-report",
        element: <IframeReport />
      },
      {
        path: 'submissions',
        element: <Submissions />
      },
      {
        path: 'dashboard',
        element: <Overview />
      },
      {
        path: 'plugin',
        element: <Plugin />
      },
      {
        path: 'plugin/edit/:pluginId',
        element: <Plugin />
      },
      {
        path: 'useraccess',
        children: [
          {
            path: '/',
            element: (
              <UserPermission>
                <ListManager />
              </UserPermission>
            )
          },
          {
            path: '/edit/:managerId',
            element: (
              <UserPermission>
                <UserAccessComponent />
              </UserPermission>
            )
          },
          {
            path: '/create',
            element: (
              <UserPermission>
                <UserAccessComponent />
              </UserPermission>
            )
          }
        ],
      },
      {
        path: 'metatag',
        element: <MetaTag />
      },
      {
        path: 'accounting',
        children: [
          {
            path: '/',
            element: <AccountingCategory />
          },
          {
            path: '/create',
            element: <AccountingCategoryCreate />
          },
          {
            path: '/edit/:accountingCategoryId',
            element: <AccountingCategoryEdit />
          }         
        ]
      },
      {
        path: 'account',
        element: <Account />
      },
      {
        path: 'account/:profile',
        element: <Account />
      },
      {
        path: 'calendar',
        element: <Calendar />
      },
      {
        path: '/bookings',
        element: <BookingsTab />
      },
      {
        path: 'promocode',
        children: [
          {
            path: '/',
            element: <PromoCode />
          },
          {
            path: '/new',
            element: <CreatePromoForm />
          },
          {
            path: '/edit/:promoId',
            element: <CreatePromoForm />
          },
          
        ]
      },
      {
        path: 'giftcard',
        children: [
          
          {
            path: '/new',
            element: <CreateGiftCard />
          },
          {
            path: '/edit/:giftcardId',
            element: <CreateGiftCard />
          },
          {
            path: '/list',
            element: <GiftCards />
          },
          
        ]
      },
      {
        path: 'outlets',
        children: [
          {
            path: '/',
            element: <Outlets />
          },
          {
            path: 'new',
            element: <OutletCreate />
          },
          {
            path: 'new/:outletId',
            element: <OutletCreate />
          },
          {
            path: ':outletId',
            element: <OutletDetails />
          },
          {
            path: ':outletId/edit',
            element: <OutletCreate />
          },
          {
            path: ':outletId/service',
            element: <OutletServiceDetails />
          },
          {
            path: ':outletId/service/create-plan',
            element: <ServicePlanCreate />
          },
          {
            path: ':outletId/service/edit-plan',
            element: <ServicePlanEdit />
          },
          {
            path: ':outletId/membership/create-plan',
            element: <MembershipPlanCreate />
          },
          {
            path: ':outletId/membership/edit-plan',
            element: <MembershipPlanEdit />
          },
          {
            path: ':outletId/bookings',
            element: <Bookings />
          },
          {
            path: ':outletId/bookings/details',
            element: <BookingDetail />
          },
          {
            path: ':outletId/venue/add-venue',
            element: <AddVenue />
          },
          {
            path: ':outletId/addon',
            element: <AddonList />
          },
          {
            path: ':outletId/addon/add',
            element: <AddonItemCreate />
          },
          {
            path: ':outletId/addon/edit',
            element: <AddonItemEdit />
          },
          {
            path: ':outletId/deal-tags',
            element: <DealTagList />
          },
          {
            path: ':outletId/deal-tags/add',
            element: <DealTagCreate />
          },
        ]
      },
      {
        path: 'services',
        element: <Services />
      },
      {
        path: 'businesses',
        children: [
          {
            path: '/',
            element: <Businesses />
          },
          {
            path: 'new',
            element: <BusinessCreate />
          },
          {
            path: 'new/:businessId',
            element: <BusinessCreate />
          },
          {
            path: ':businessId',
            element: <BusinessDetails />
          },
          {
            path: ':businessId/outlet',
            element: <OutletCreate />
          },
          {
            path: ':businessId/:outletId',
            element: <OutletDetails />
          },
          {
            path: ':businessId/:outletId/service',
            element: <OutletServiceDetails />
          }
        ]
      },
      {
        path: 'chat',
        children: [
          {
            path: '/',
            element: <Chat />
          },
          {
            path: 'new',
            element: <Chat />
          },
          {
            path: ':threadKey',
            element: <Chat />
          }
        ]
      },
      {
        path: 'customers',
        children: [
          {
            path: '/',
            element: <CustomerList />
          },
          {
            path: ':customerId',
            element: <CustomerDetails />
          },
          {
            path: ':customerId/edit',
            element: <CustomerEdit />
          }
        ]
      },
      {
        path: 'invoices',
        children: [
          {
            path: '/',
            element: <InvoiceList />
          },
          {
            path: ':invoiceId',
            element: <InvoiceDetails />
          }
        ]
      },
      {
        path: 'orders',
        children: [
          {
            path: '/',
            element: <OrderList />
          },
          {
            path: ':orderId',
            element: <OrderDetails />
          }
        ]
      },
      {
        path: 'products',
        children: [
          {
            path: '/',
            element: <ProductList />
          },
          {
            path: 'new',
            element: <ProductCreate />
          }
        ]
      },
      {
        path: 'projects',
        children: [
          {
            path: 'browse',
            element: <ProjectBrowse />
          },
          {
            path: 'new',
            element: <ProjectCreate />
          },
          {
            path: ':projectId',
            element: <ProjectDetails />
          }
        ]
      },
      {
        path: 'social',
        children: [
          {
            path: 'feed',
            element: <SocialFeed />
          },
          {
            path: 'profile',
            element: <SocialProfile />
          }
        ]
      }
    ]
  },
  {
    path: 'docs',
    element: <DocsLayout />,
    children: [
      {
        path: '/',
        element: (
          <Navigate
            to="/docs/overview/welcome"
            replace
          />
        )
      },
      {
        path: '*',
        element: <Docs />
      }
    ]
  },
  {
    path: '*',
    // element: <MainLayout />,
    children: [
      {
        path: '/',
        // element: <Home />
        element: (
          <GuestGuard>
            <Login />
          </GuestGuard>
        )
      },
      {
        path: 'browse',
        element: <BrowseLayout />,
        children: [
          {
            path: '/',
            element: <Browse />
          },
          {
            path: '/buttons',
            element: <BrowseButtons />
          },
          {
            path: '/inputs',
            element: <BrowseInputs />
          },
          {
            path: '/colors',
            element: <BrowseColors />
          },
          {
            path: '/data-display/detail-lists',
            element: <BrowseDetailLists />
          },
          {
            path: '/data-display/tables',
            element: <BrowseTables />
          },
          {
            path: '/forms',
            element: <BrowseForms />
          },
          {
            path: '/modals',
            element: <BrowseModals />
          },
          {
            path: '/lists/grouped-lists',
            element: <BrowseGroupedLists />
          },
          {
            path: '/lists/grid-lists',
            element: <BrowseGridLists />
          },
          {
            path: '/typography',
            element: <BrowseTypography />
          }
        ]
      },
      {
        path: 'checkout',
        element: <Checkout />
      },
      {
        path: 'pricing',
        element: <Pricing />
      },
      {
        path: '401',
        element: <AuthorizationRequired />
      },
      {
        path: '404',
        element: <NotFound />
      },
      {
        path: '500',
        element: <ServerError />
      },
      {
        path: '*',
        element: <NotFound />
      }
    ]
  }
];

export default routes;
