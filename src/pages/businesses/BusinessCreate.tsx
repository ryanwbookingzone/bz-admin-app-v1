import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import type { FC } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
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
// import useAuth from 'src/hooks/useAuth';
import useSettings from '../../hooks/useSettings';
import ArrowLeftIcon from '../../icons/ArrowLeft';
import ChevronRightIcon from '../../icons/ChevronRight';
import gtm from '../../lib/gtm';
import { BusinessForm } from '../../components/dashboard/business';

interface LocationState {
  businessDetail: any;
}

const BusinessCreate: FC = () => {
  const { settings } = useSettings();
  const location = useLocation() as Location<LocationState>;
  const [businessId, setBusinessId] = useState('');
  // const { user } = useAuth();
  // const { outletId, serviceItemType } = location.state?.initialValues;
  // const params = useParams();
  // const [isEdit] = useState<boolean>(false);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    // getBusinessDetail();
    // console.log(initial);
    if (location.state) setBusinessId(location.state.businessDetail.id);
  }, []);

  return (
    <>
      <Helmet>
        <title>Business Create</title>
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
                {location.state ? 'Edit Business Detail' : 'Create a new business'}
              </Typography>
              <Breadcrumbs
                aria-label="breadcrumb"
                separator={<ChevronRightIcon fontSize="small" />}
                sx={{ mt: 1 }}
              >
                <Link
                  color="textPrimary"
                  component={RouterLink}
                  to="/app/businesses"
                  variant="subtitle2"
                >
                  Businesses
                </Link>
                {location.state ? (
                  <Link
                    color="textPrimary"
                    component={RouterLink}
                    to={`/app/businesses/${businessId}`}
                    variant="subtitle2"
                  >
                    Business Detail
                  </Link>
                ) : (null)}

                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  {location.state ? 'Edit Business' : 'Create Business'}
                </Typography>
              </Breadcrumbs>
            </Grid>
            <Grid item>
              <Box sx={{ m: -1 }}>
                <Button
                  color="primary"
                  component={RouterLink}
                  startIcon={<ArrowLeftIcon fontSize="small" />}
                  sx={{ mt: 1 }}
                  to={location.state ? `/app/businesses/${businessId}` : '/app/businesses'}
                  variant="outlined"
                >
                  Back
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <BusinessForm
              businessDetail={location.state?.businessDetail}
              businessId={location.state?.businessDetail.id}
            />
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default BusinessCreate;
