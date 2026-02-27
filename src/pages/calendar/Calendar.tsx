import { useEffect, useState } from 'react';
import type { FC } from 'react';
// import { Link as RouterLink } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  Breadcrumbs,
  Container,
  Grid,
  Card,
  Typography
} from '@material-ui/core';
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
import ChevronRightIcon from '../../icons/ChevronRight';
import gtm from '../../lib/gtm';
import CalendarView from './CalendarView';
import { PositionStore } from './PositionStore';
import { useScrollPosition } from './UseScrollPosition';

const Calendar: FC = () => {
  const { settings } = useSettings();
  const { user } = useAuth();
  const positionsStore = PositionStore();
  const [scroll, setScroll] = useState(0);

  useScrollPosition(
    ({ prevPos, currPos }) => {
      positionsStore.setViewportPosition(currPos);
      console.log(currPos)
      
    },
    [positionsStore],
    null,
    true
  );

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
      <Helmet>
        <title>Reservations</title>
      </Helmet>
      {/* <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 4
        }}
      > */}
        <Container className="bz-container" id="bz-calendar-h">
          <Grid
            container
            justifyContent="space-between"
            spacing={3}
          >
            <Grid item sx={{mt: 2 }}>
              <Typography
                color="textPrimary"
                variant="h5"
              >
                Calendar Reservation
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
                  Calendar
                </Typography>
              </Breadcrumbs>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <Card sx={{
              mt: 3,
              py: 3
            }}
            >
              <CalendarView />
            </Card>
          </Box>
        </Container>
      {/* </Box> */}
    </>
  );
};
export default Calendar;
