import React, { useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useParams } from 'react-router';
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
import AddMembershipForm from './AddMembershipForm';

interface LocationState {
  planDetail?: any;
}

const MembershipPlanEdit: FC = () => {
  const { settings } = useSettings();
  const location = useLocation() as Location<LocationState>;
  const { planDetail } = location.state;
  const params = useParams();

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    console.log(planDetail);
  }, []);

  return (
    <>
      <Helmet>
        <title>Membership Plan Create</title>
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
                Edit Membership Plan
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
                  Edit Membership Plan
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
                  to={`/app/outlets/${params.outletId}`}
                  variant="outlined"
                >
                  Cancel
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <AddMembershipForm planDetail={location.state?.planDetail} />
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default MembershipPlanEdit;
