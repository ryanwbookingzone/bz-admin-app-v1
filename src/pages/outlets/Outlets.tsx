import { useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  Typography
} from '@material-ui/core';
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
import ChevronRightIcon from '../../icons/ChevronRight';
import PlusIcon from '../../icons/Plus';
import gtm from '../../lib/gtm';
import { OutletListTable } from '../../components/dashboard/outlet';

const Outlets: FC = () => {
  const { settings } = useSettings();
  const { user } = useAuth();

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    console.log(user);
  }, []);

  return (
    <>
      <Helmet>
        <title>Outlet List</title>
      </Helmet>
      <Container className="bz-container">
        <Box
          sx={{
            backgroundColor: 'background.default',
            minHeight: '100%',
            py: 4
          }}
        >
          <Box>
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
                  Outlet List
                </Typography>
                <Breadcrumbs
                  aria-label="breadcrumb"
                  separator={<ChevronRightIcon fontSize="small" />}
                  sx={{ mt: 1 }}
                >
                  <Typography
                    color="textSecondary"
                    variant="subtitle2"
                  >
                    Outlets
                  </Typography>
                </Breadcrumbs>
              </Grid>
              <Grid item>
                {user.role === 'ADM' ? (
                  <Box sx={{ m: -1 }}>
                    <Button
                      color="primary"
                      component={RouterLink}
                      startIcon={<PlusIcon fontSize="small" />}
                      sx={{ m: 1 }}
                      to="/app/outlets/new"
                      variant="contained"
                    >
                      Add New Outlet
                    </Button>
                  </Box>
                ) : null }
              </Grid>
            </Grid>
            <Box sx={{ mt: 3 }}>
              <OutletListTable businessId={user.id} />
            </Box>
          </Box>
        </Box>
      </Container>
    </>
  );
};
export default Outlets;
