import { useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { Location } from 'history';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  Link,
  Typography
} from '@material-ui/core';
import useSettings from '../../hooks/useSettings';
import ArrowLeftIcon from '../../icons/ArrowLeft';
import ChevronRightIcon from '../../icons/ChevronRight';
import gtm from '../../lib/gtm';
import AddonView from './AddonView';

interface LocationState {
  addonList?: any;
  businessId?: any;
}

const AddonItemCreate: FC = () => {
  const { settings } = useSettings();
  const params: any = useParams();
  const location = useLocation() as Location<LocationState>;
  const { addonList, businessId } = location.state;
  const navigate = useNavigate();

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    console.log('params = ', params);
  }, []);

  const handleCancelClick = () => {
    // console.log('planDetail', location.state.serviceDetail);
    navigate(`/app/outlets/${params.outletId}`);
  };

  return (
    <>
      <Helmet>
        <title>Addons Create</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 4
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          <Grid
            container
            justifyContent="space-between"
            spacing={3}
          >
            <Grid item>
              <Typography
                color="textPrimary"
                variant="h5"
              >
                Add Addon Items
              </Typography>
              <Breadcrumbs
                aria-label="breadcrumb"
                separator={<ChevronRightIcon fontSize="small" />}
                sx={{ mt: 1 }}
              >
                <Link
                  color="textPrimary"
                  component={RouterLink}
                  to="/app/outlets"
                  variant="subtitle2"
                >
                  Outlets
                </Link>
                <Link
                  color="textPrimary"
                  component={RouterLink}
                  to={`/app/outlets/${params.outletId}`}
                  variant="subtitle2"
                >
                  Outlet Detail
                </Link>
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  Create Addon
                </Typography>
              </Breadcrumbs>
            </Grid>
            <Grid item>
              <Box sx={{ m: -1 }}>
                <Button
                  color="primary"
                  // component={RouterLink}
                  startIcon={<ArrowLeftIcon fontSize="small" />}
                  sx={{ mt: 1 }}
                  // to={`/app/outlets/${outletId}/service`}
                  variant="outlined"
                  onClick={handleCancelClick}
                >
                  Back
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <AddonView details={addonList} outletId={params.outletId} businessId={businessId} /> 
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default AddonItemCreate;
