import React, { useCallback, useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'src/store';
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
import useIsMountedRef from '../../hooks/useIsMountedRef';
import ChevronRightIcon from '../../icons/ChevronRight';
import ArrowLeftIcon from '../../icons/ArrowLeft';
import gtm from '../../lib/gtm';
import useSettings from '../../hooks/useSettings';
import { Asf } from '../../services';
import Bowling from './Bowling';
import ServicePlan from './ServicePlan';
import { setAccountDetails } from 'src/slices/accounting';

interface LocationState {
  serviceDetail: any;
  outletDetail: any;
  edit: boolean;
}

const OutletServiceDetails: FC = () => {
  const isMountedRef = useIsMountedRef();
  const { settings } = useSettings();
  const location = useLocation() as Location<LocationState>;
  const params = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [outlet, setOutlet] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [outletServiceDetail, setOutletServiceDetail] = useState<any>({});
  const [serviceConfigId, setServiceConfigId] = useState<any>('');
  let serviceDetail = location.state?.serviceDetail;
  const outletDetail = location.state?.outletDetail;
  const edit = location.state?.edit;
  const { user } = useAuth();
  // const [isEdit, setIsEdit] = useState<boolean>(edit);
  const getOutletDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      console.log('serviceDetail', serviceDetail, 'outletDetail', outletDetail);
      if (!serviceDetail) {
        let re = sessionStorage.getItem('serviceDetail');
        serviceDetail = re;
      }
      const response = await Asf.user.getOutletDetail(serviceDetail.businessId, params.outletId);
      if (isMountedRef.current) {
        setOutlet(response.outlet);
        sessionStorage.setItem('region', response.outlet.region);
      }
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
    setIsLoading(false);
  }, [isMountedRef]);

  useEffect(() => {
    if (serviceDetail) {
      setOutletServiceDetail(serviceDetail);
      setServiceConfigId(serviceDetail.id);
      Asf.storage.sessionStore('LocationServiceDetail', location.state);
      console.log('out service detail = ', outletServiceDetail);
    } else if (outletDetail) {
      setOutletServiceDetail(outletDetail);
      Asf.storage.sessionStore('LocationServiceDetail', location.state);
      console.log('out service detail = ', outletServiceDetail);
    } else {
      const data = Asf.storage.sessionRetrieve('LocationServiceDetail');
      // const dataLocation = Asf.storage.sessionRetrieve('LocationServiceDetail');
      // setLocationData(dataLocation);
      if (data && data.serviceDetail) {
        setOutletServiceDetail(data.serviceDetail);
        setServiceConfigId(data.serviceDetail.id);
      }
      // setIsEdit(data.edit);
    }
    getOutletDetail();
    gtm.push({ event: 'page_view' });
  }, []);

  const onServiceAdd = (id) => {
    outletServiceDetail.id = id;
    setOutletServiceDetail(outletServiceDetail);
    setServiceConfigId(id);
  };

  const handleDeleteIndex = () => {
    const planIndex = localStorage.getItem('planListIndex');
    if (planIndex) {
      localStorage.removeItem('planListIndex');
    }
    sessionStorage.removeItem('planCurrentTab');
  };

  const handleCancelClick = () => {
    dispatch(setAccountDetails({}));
    handleDeleteIndex();
    if (user.role === 'ADM') {
      navigate(`/app/businesses/${serviceDetail.businessId}/${outletServiceDetail ? outletServiceDetail.outletId : serviceDetail.outletId}`);
    } else {
      navigate(`/app/outlets/${outletServiceDetail ? outletServiceDetail.outletId : serviceDetail.outletId}`);
    }
  };

  return (
    <>
      <Helmet>
        <title>Outlet Service Detail</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 4
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          {/* <Spinner show={isLoading} /> */}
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
                {/* {outlet.name} */}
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
                      onClick={handleDeleteIndex}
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
                      to={`/app/businesses/${serviceDetail.businessId}`}
                      variant="subtitle2"
                      onClick={handleDeleteIndex}
                    >
                      Business Detail
                    </Link>
                    <ChevronRightIcon
                      fontSize="small"
                      sx={{ mb: -0.5 }}
                    />
                    <Link
                      color="textPrimary"
                      component={RouterLink}
                      to={`/app/businesses/${serviceDetail.businessId}/${outletServiceDetail ? outletServiceDetail.outletId : serviceDetail.outletId}`}
                      variant="subtitle2"
                      onClick={handleDeleteIndex}
                    >
                      {outlet && outlet.name ? outlet.name : 'outlet Detail'}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      color="textPrimary"
                      component={RouterLink}
                      to="/app/outlets"
                      variant="subtitle2"
                      onClick={handleDeleteIndex}
                    >
                      Outlets
                    </Link>
                    <ChevronRightIcon
                      fontSize="small"
                      sx={{ mb: -0.5 }}
                    />
                    <Link
                      color="textPrimary"
                      component={RouterLink}
                      to={`/app/outlets/${outletServiceDetail ? outletServiceDetail.outletId : serviceDetail.outletId}`}
                      variant="subtitle2"
                      onClick={handleDeleteIndex}
                    >
                      {outlet && outlet.name ? outlet.name : 'outlet Detail'}
                    </Link>
                  </>
                )}
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  {outletServiceDetail ? outletServiceDetail.serviceId === 'BOWLING' ? 'ENTERTAINMENT': outletServiceDetail.serviceId : serviceDetail.serviceId}
                </Typography>
              </Breadcrumbs>
            </Grid>
            <Grid item>
              <Box sx={{ m: -1 }}>
                <Button
                  color="primary"
                  startIcon={<ArrowLeftIcon fontSize="small" />}
                  sx={{ mt: 1 }}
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
              <Box
                sx={{
                  m: 2
                }}
              >
                {isLoading ? <Skeleton variant="rectangular" width="100%" height={100} />
                  :
                  <Bowling
                    edit={edit}
                    serviceDetail={outletServiceDetail}
                    setServiceDetail={setOutletServiceDetail}
                    onServiceAdd={onServiceAdd}
                  />
                }
              </Box>
              {serviceConfigId ? (
                <>
                  <Divider />
                  <Box
                    sx={{
                      m: 2
                    }}
                  >
                    {isLoading ? <Skeleton variant="rectangular" width="100%" height={300} />
                      :
                      <ServicePlan
                        outletId={outletServiceDetail.outletId}
                        businessId={outletServiceDetail.businessId}
                        serviceId={outletServiceDetail.serviceId}
                        serviceConfigId={outletServiceDetail.id}
                        edit={edit}
                        region={outlet && outlet.region}
                      // serviceDetail={outletServiceDetail}
                      />
                    }
                  </Box>
                </>
              ) : null}
            </Card>
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default OutletServiceDetails;
