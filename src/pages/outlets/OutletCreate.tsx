import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useParams, useLocation } from 'react-router-dom';
import type { Location } from 'history';
import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  Link,
  Typography
} from '@material-ui/core';
import useAuth from 'src/hooks/useAuth';
import { Asf } from 'src/services';
import useSettings from '../../hooks/useSettings';
import ArrowLeftIcon from '../../icons/ArrowLeft';
import ChevronRightIcon from '../../icons/ChevronRight';
import gtm from '../../lib/gtm';
import { OutletForm } from '../../components/dashboard/outlet';

interface LocationState {
  outletDetail: any;
}

const OutletCreate: FC = () => {
  const { settings } = useSettings();
  const params: any = useParams();
  const { user } = useAuth();
  const location = useLocation() as Location<LocationState>;
  const [businessId, setBusinessId] = useState('');

  useEffect(() => {
    console.log('params', params, location);
    if (location.state) {
      setBusinessId(location.state.outletDetail.businessId);
      Asf.storage.sessionStore('businessId', location.state.outletDetail.businessId);
      Asf.storage.sessionStore('outletId', location.state.outletDetail.id);
    } else if (params.businessId) {
      setBusinessId(params.businessId);
      Asf.storage.sessionStore('businessId', params.businessId);
    } else {
      const data = Asf.storage.sessionRetrieve('businessId');
      setBusinessId(data);
    }
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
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
                {(location.state && location.state.outletDetail) ? 'Edit Outlet' : 'Create a new outlet'}
              </Typography>
              <Breadcrumbs
                aria-label="breadcrumb"
                separator={<ChevronRightIcon fontSize="small" />}
                sx={{ mt: 1 }}
              >
                {user.role === 'ADM' ? (
                  <>
                    <Link
                      color="textPrimary"
                      component={RouterLink}
                      to="/app/businesses"
                      variant="subtitle2"
                    >
                      Businesses
                    </Link>
                    <ChevronRightIcon
                      fontSize="small"
                      sx={{ mb: -0.5 }}
                    />
                    <Link
                      color="textPrimary"
                      component={RouterLink}
                      to={`/app/businesses/${businessId}`}
                      variant="subtitle2"
                    >
                      Business Detail
                    </Link>
                    {location.state ? (
                      <>
                        <ChevronRightIcon
                          fontSize="small"
                          sx={{ mb: -0.5 }}
                        />
                        <Link
                          color="textPrimary"
                          component={RouterLink}
                          to={location.state ? `/app/businesses/${businessId}/${params.outletId}` : `/app/businesses/${businessId}`}
                          variant="subtitle2"
                        >
                          Outlet Detail
                        </Link>
                      </>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Link
                      color="textPrimary"
                      component={RouterLink}
                      to="/app/outlets"
                      variant="subtitle2"
                    >
                      Outlets
                    </Link>
                    <ChevronRightIcon
                      fontSize="small"
                      sx={{ mb: -0.5 }}
                    />
                    {location.state ? (
                      <>
                        <Link
                          color="textPrimary"
                          component={RouterLink}
                          to={`/app/outlets/${params.outletId}`}
                          variant="subtitle2"
                        >
                          Outlet Detail
                        </Link>
                      </>
                    ) : null}
                  </>
                )}
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  {(location.state && location.state.outletDetail) ? 'Edit Outlet' : 'Create Outlet'}
                </Typography>
              </Breadcrumbs>
            </Grid>
            <Grid item>
              <Box sx={{ m: -1 }}>
                {user.role === 'ADM' ? (
                  <Button
                    color="primary"
                    component={RouterLink}
                    startIcon={<ArrowLeftIcon fontSize="small" />}
                    sx={{ mt: 1 }}
                    to={location.state ? `/app/businesses/${businessId}/${params.outletId}` : `/app/businesses/${businessId}`}
                    variant="outlined"
                  >
                    Back
                  </Button>
                ) : (
                  <Button
                    color="primary"
                    component={RouterLink}
                    startIcon={<ArrowLeftIcon fontSize="small" />}
                    sx={{ mt: 1 }}
                    to={(params.outletId) ? `/app/outlets/${params.outletId}` : '/app/outlets'}
                    variant="outlined"
                  >
                    Back
                  </Button>
                )}
              </Box>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <OutletForm
              businessId={params.businessId}
              outletDetail={location.state?.outletDetail}
            />
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default OutletCreate;
