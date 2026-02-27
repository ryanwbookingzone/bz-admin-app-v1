import { useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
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
import { BuyNowForm } from '../../components/dashboard/servicePlan';
import { useDispatch } from 'src/store';
import { setServiceItemType } from 'src/slices/serviceItem';

interface LocationState {
  serviceDetail?: any;
  venueList?: any;
  region?: string;
}

const ServicePlanCreate: FC = () => {
  const { settings } = useSettings();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const serviceItemCreate = JSON.parse(localStorage.getItem('serviceItemCreate'));
  console.log('serviceItemCreate', serviceItemCreate);
  const { outletId, serviceItemType, venueList } = serviceItemCreate.serviceDetail;
  const region = serviceItemCreate.region;

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    dispatch(setServiceItemType(serviceItemType));
  }, []);

  const handleCancelClick = () => {
    console.log('planDetail', serviceItemCreate.serviceDetail);
    navigate(`/app/outlets/${outletId}/service`, {
      state: {
        edit: true,
        detail: serviceItemCreate.serviceDetail
      }
    });
  };

  return (
    <>
      <Helmet>
        <title>Outlet Service Plan Create</title>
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
                Create a new plan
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
                  to={`/app/outlets/${outletId}`}
                  variant="subtitle2"
                >
                  Outlet Detail
                </Link>
                <Link
                  color="textPrimary"
                  // component={RouterLink}
                  // to={`/app/outlets/${outletId}/service`}
                  variant="subtitle2"
                  onClick={handleCancelClick}
                >
                  Entertainment
                </Link>
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  {`Create ${serviceItemType} Service Plan`}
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
            {serviceItemType === 'BUY_NOW' ? <BuyNowForm serviceDetail={serviceItemCreate.serviceDetail} venueList={serviceItemCreate.venueList} region={region}/> : null }
            {serviceItemType === 'PARTY_EVENT' ? <BuyNowForm serviceDetail={serviceItemCreate.serviceDetail} /> : null }
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default ServicePlanCreate;
