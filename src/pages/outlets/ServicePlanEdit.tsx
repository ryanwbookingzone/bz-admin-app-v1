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
  planDetail?: any;
  serviceItemType: string;
  edit: boolean;
  venueList?: any;
  region?: string;
  addonList?: any;
}

const ServicePlanEdit: FC = () => {
  const { settings } = useSettings();
  const location = useLocation() as Location<LocationState>;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { planDetail, serviceItemType, venueList, region, addonList } = location.state;

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    dispatch(setServiceItemType(serviceItemType));
  }, []);

  const handleCancelClick = () => {
    console.log('planDetail', planDetail);
    navigate(`/app/outlets/${planDetail && planDetail.outletId}/service`, {
      state: {
        edit: true,
        detail: planDetail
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
                Edit plan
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
                  to={`/app/outlets/${planDetail && planDetail.outletId}`}
                  variant="subtitle2"
                >
                  Outlet Detail
                </Link>
                <Link
                  color="textPrimary"
                  // component={RouterLink}
                  // to={`/app/outlets/${planDetail && planDetail.outletId}/service`}
                  variant="subtitle2"
                  onClick={handleCancelClick}
                >
                  Entertainment
                </Link>
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  {`Edit ${serviceItemType} Service Plan`}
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
                  onClick={handleCancelClick}
                  variant="outlined"
                >
                  Back
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            {(serviceItemType === 'BUY_NOW') ? <BuyNowForm planDetail={location.state?.planDetail} venueList={venueList} addonList={addonList} region={region}/> : null }
            {(serviceItemType === 'PARTY_EVENT') ? <BuyNowForm planDetail={location.state?.planDetail} /> : null }
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default ServicePlanEdit;
