import React, { useCallback, useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import type { Location } from 'history';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  Breadcrumbs,
  Container,
  Grid,
  Link,
  Typography,
  Card,
  Divider,
  Button,
  Skeleton
} from '@material-ui/core';
import { useParams } from 'react-router';
import useAuth from 'src/hooks/useAuth';
import OutletContactDetails from 'src/components/dashboard/outlet/OutletContactDetails';
import OutletSetTime from 'src/components/dashboard/outlet/OutletSetTime';
import useIsMountedRef from '../../hooks/useIsMountedRef';
import ChevronRightIcon from '../../icons/ChevronRight';
import ArrowLeftIcon from '../../icons/ArrowLeft';
import gtm from '../../lib/gtm';
import useSettings from '../../hooks/useSettings';
import { Asf } from '../../services';
import { Spinner } from '../../components/common';
import OutletTabs from '../../components/dashboard/outlet/OutletTabs';

interface LocationState {
  businessId: string;
}

const OutletDetails: FC = () => {
  const isMountedRef = useIsMountedRef();
  const { settings } = useSettings();
  const params = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as Location<LocationState>;
  const [outlet, setOutlet] = useState<any>(null);
  // const [businessId, setBusinessId] = useState('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [bizId, setBizId] = useState('');

  const getOutletDetail = useCallback(async (businessId) => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getOutletDetail(location.state ? location.state.businessId : businessId, params.outletId);
      console.log(response, isMountedRef);
      if (isMountedRef.current) {
        setOutlet(response.outlet);
        sessionStorage.setItem('region', response.outlet.region);
        console.log('response = ', response.outlet);
      }
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
    setIsLoading(false);
  }, [isMountedRef]);

  const UpdateOutletDetail = async (data: any) => {
    try {
      const response = await Asf.user.updateOutlet({ ...outlet, status: data }, location.state ? location.state.businessId : bizId, params.outletId);
      console.log(response);
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
    getOutletDetail(location.state ? location.state.businessId : bizId);
  };

  const updateOutletStatus = (data: any, value: any) => {
    console.log('OutletUpdate', data, value);
    UpdateOutletDetail(data);
  };

  const handleCancelClick = () => {
    if (user.role === 'ADM') {
      navigate(`/app/businesses/${bizId}`);
    } else {
      navigate('/app/outlets');
    }
  };

  useEffect(() => {
    setIsLoading(true);
    console.log('params', params);
    gtm.push({ event: 'page_view' });
    let busId = '';
    if (location.state && location.state.businessId) {
      busId = location.state.businessId;
      Asf.storage.sessionStore('businessId', location.state.businessId);
      setBizId(busId);
    } else {
      const busId1 = Asf.storage.sessionRetrieve('businessId');
      if (busId1) {
        busId = busId1;
      }
      setBizId(busId);
    }
    setBizId(busId);
    if (busId) {
      getOutletDetail(busId);
    }
    getOutletDetail(busId);
    console.log(bizId);
    // getOutletDetail();
  }, []);

  if (!outlet) {
    // return <Spinner show={isLoading} />;
    <Skeleton variant="rectangular" width='100%' height={100} style={{ 'marginTop': '100px'}} />;
  }

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <Helmet>
        <title>Outlets Details</title>
      </Helmet>
      {isLoading ? <Skeleton variant="rectangular" width='100%' height={100} />
        :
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
                  {outlet && outlet.name}
                </Typography>
                <Breadcrumbs
                  aria-label="breadcrumb"
                  separator={<ChevronRightIcon fontSize="small" />}
                  sx={{ mt: 1 }}
                >
                  {user.role !== 'ADM' ? (
                    <>
                      <Link
                        color="textPrimary"
                        component={RouterLink}
                        to={(user.role === 'ADM') ? `/app/businesses/${bizId}` : '/app/outlets'}
                        variant="subtitle2"
                      >
                        Outlets
                      </Link>
                    </>
                  ) : (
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
                        to={`/app/businesses/${bizId}`}
                        variant="subtitle2"
                      >
                        Business Detail
                      </Link>
                    </>
                  )}
                  <Typography
                    color="textSecondary"
                    variant="subtitle2"
                  >
                    Outlet Detail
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
              <Card>
                {isLoading ? <Skeleton variant="rectangular" width='100%' height={100} />
                  :
                  <Box
                    sx={{
                      m: 2
                    }}
                  >
                    <OutletContactDetails
                      detail={outlet}
                      onChange={(newStatus) => updateOutletStatus(newStatus, outlet)}
                      getOutletDetail={getOutletDetail}
                    />
                  </Box>
                }
                {isLoading ? <Skeleton variant="rectangular" width='100%' height={100} />
                  :
                  <Box
                    sx={{
                      m: 5
                    }}
                  >
                    <OutletSetTime
                      detail={outlet}
                      outletId={params.outletId}
                      businessId={bizId}
                      getOutletDetail={getOutletDetail}
                    />
                  </Box>
                }
                {isLoading ? <Skeleton variant="rectangular" width='100%' height={100} />
                  :
                  <>
                    <Divider />
                    <Box
                      sx={{
                        m: 2
                      }}
                    >
                      <OutletTabs
                        outletId={params.outletId}
                        detail={outlet}
                        businessId={bizId}
                      />
                    </Box>
                  </>}
              </Card>
            </Box>
          </Container>
        </Box>
      }
    </>
  );
};

export default OutletDetails;
