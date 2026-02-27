import React, { useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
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
  membershipDetail?: any;
}

const MembershipPlanCreate: FC = () => {
  const { settings } = useSettings();
  // const params: any = useParams();
  const location = useLocation() as Location<LocationState>;
  const { outletId } = location.state?.membershipDetail;

  useEffect(() => {
    gtm.push({ event: 'page_view' });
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
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  Create Membership Plan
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
                  to={`/app/outlets/${outletId}`}
                  variant="outlined"
                >
                  Cancel
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <AddMembershipForm membershipDetail={location.state?.membershipDetail} />
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default MembershipPlanCreate;
