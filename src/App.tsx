import { useEffect } from 'react';
import type { FC } from 'react';
import { useRoutes } from 'react-router-dom';
import { SnackbarProvider } from 'notistack';
import { ThemeProvider } from '@material-ui/core';
import './i18n';
import GlobalStyles from './components/GlobalStyles';
import SettingsDrawer from './components/SettingsDrawer';
import SplashScreen from './components/SplashScreen';
import { gtmConfig } from './config';
import useAuth from './hooks/useAuth';
import useScrollReset from './hooks/useScrollReset';
import useSettings from './hooks/useSettings';
import gtm from './lib/gtm';
import routes from './routes';
import { createTheme } from './theme';
import { Asf } from './services';
import { setIsMobile } from './slices/calendar';
import { useDispatch, useSelector } from 'src/store/index';
import { Utils } from './services/Utils';

const App: FC = () => {
  const content = useRoutes(routes);
  const { settings } = useSettings();
  const auth = useAuth();
  useScrollReset();
  const { isMobile } = useSelector((state) => state.calendar);
  const dispatch = useDispatch();


  useEffect(() => {
    gtm.initialize(gtmConfig);
    Asf.config.load();
  }, []);

  useEffect(() => {
  const isMobileDev = Utils.checkIsMobile();
  dispatch(setIsMobile(isMobileDev));
  }, []);

  const theme = createTheme({
    direction: settings.direction,
    responsiveFontSizes: settings.responsiveFontSizes,
    roundedCorners: settings.roundedCorners,
    theme: settings.theme
  });

  // Sentry.init({
  //   // dsn: process.env.SENTRY_URL,
  //   // dsn: "https://a7c26e4ad150444d877ae7958bf9ae71@o1306369.ingest.sentry.io/6548876", /test /prod
  //   dsn: "https://b0e3daf4a8b1475894f3dbbd207077b7@o1316904.ingest.sentry.io/6569816",
  //   integrations: [new BrowserTracing()],
  
  //   // Set tracesSampleRate to 1.0 to capture 100%
  //   // of transactions for performance monitoring.
  //   // We recommend adjusting this value in production
  //   tracesSampleRate: 1.0,
  // });

  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://cdn.magensa.net/te-connect/1.0.4/te-connect.js";
    script.async = true;
    document.body.appendChild(script);
    const script1 = document.createElement('script');
    script1.src = "https://cdn.magensa.net/te-connect-js/1.0.2/te-connect-js.js";
    script1.async = true;
    document.body.appendChild(script1);
    const magneflexScript = document.createElement('script');
    magneflexScript.src = "https://demo.magensa.net/magneflex/MTMagneFlexLibJs.js";
    magneflexScript.async = true;
    document.body.appendChild(magneflexScript);
    // star web printer
    const StarWebPrintBuilder = document.createElement('script');
    StarWebPrintBuilder.src = "https://opptygo-dev-public.s3.amazonaws.com/printer/StarWebPrintBuilder.js";
    StarWebPrintBuilder.async = true;
    document.body.appendChild(StarWebPrintBuilder);
    const StarWebPrintTrader = document.createElement('script');
    StarWebPrintTrader.src = "https://opptygo-dev-public.s3.amazonaws.com/printer/StarWebPrintTrader.js";
    StarWebPrintTrader.async = true;
    document.body.appendChild(StarWebPrintTrader);
    const StarWebPrintExtManager = document.createElement('script');
    StarWebPrintExtManager.src = "https://opptygo-dev-public.s3.amazonaws.com/printer/StarWebPrintExtManager.js";
    StarWebPrintExtManager.async = true;
    document.body.appendChild(StarWebPrintExtManager);
    return () => {
      document.body.removeChild(script);
    }
  }, []);

  return (
      <ThemeProvider theme={theme}>
        <SnackbarProvider
          dense
          maxSnack={3}
        >
          <GlobalStyles />
          <SettingsDrawer />
            {auth.isInitialized ? content : <SplashScreen />}
        </SnackbarProvider>
      </ThemeProvider>
  );
};

export default App;
