import React, { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import {
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
  Grid,
  Avatar
} from '@material-ui/core';
import useAuth from 'src/hooks/useAuth';
import PencilAltIcon from '../../icons/PencilAlt';

// const partydetail = {
//   bookingDuration: [
//     {
//       value: 1,
//       label: '1 hour '
//     },
//     {
//       value: 2,
//       label: '2 hour '
//     },
//     {
//       value: 3,
//       label: '3 hour '
//     }
//   ],
//   time:
//     {
//       from: '10:00',
//       interval: '60',
//       to: '18:00'
//     },
//   packages: {
//     members: '6',
//     price: '$9.99',
//     additionalPersonPrice: '$5'
//   }
// };

interface PartyEventTabProps {
  plan: any;
  edit: boolean;
}

const PartyEventTabContent: FC<PartyEventTabProps> = (props: PartyEventTabProps) => {
  // const { settings } = useSettings();
  const { plan, edit } = props;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState<any>({});
  // const [packageSelected, setPackageSelected] = useState(0);

  useEffect(() => {
    if (plan && plan.schedules) {
      setSchedule(plan.schedules[0]);
    }
    console.log(plan);
  }, [plan]);

  const onEditPartyClick = () => {
    navigate(`/app/outlets/${plan.outletId}/service/edit-plan`, {
      state: {
        planDetail: plan,
        serviceItemType: 'PARTY_EVENT'
      }
    });
  };

  return (
    <>
      <Grid
        container
        spacing={2}
      >
        {(user.role !== 'ADM' && edit) ? (
          <Grid
            item
            md={12}
          >
            <Box sx={{ mb: 2 }}>
              <Button
                color="primary"
                size="small"
                startIcon={<PencilAltIcon />}
                variant="contained"
                sx={{ float: 'right' }}
                onClick={onEditPartyClick}
              >
                Edit
              </Button>
            </Box>
          </Grid>
        ) : null}
        <Grid
          item
          md={6}
        >
          <Box
            boxShadow={2}
            sx={{ width: '380px', height: '200px' }}
            borderRadius={1}
          >
            <Avatar
              variant="rounded"
              sx={{ width: '380px', height: '200px' }}
            >
              <img
                alt="party and event"
                src={plan.imageUrl}
                style={{ width: '380px', height: '200px' }}
              />
            </Avatar>
          </Box>
        </Grid>
        <Grid
          item
          md={6}
        >
          <Box sx={{ ml: 6 }}>
            <Typography
              color="textPrimary"
              variant="subtitle2"
            >
              {plan.title}
            </Typography>
            <Typography
              color="textSecondary"
              variant="body2"
            >
              {plan.description}
            </Typography>
          </Box>
        </Grid>
      </Grid>
      <Card
        sx={{ mt: 2 }}
      >
        <Table>
          <TableBody>
            {/* <TableRow>
              <TableCell>
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  Reservation timings
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  color="textSecondary"
                  variant="body2"
                >
                  {plan && plan.time && plan.time.map((slot) => (
                    `${moment(slot.from).format('HH:mm a')} - ${moment(slot.to).format('HH:mm a')}, Increment - ${slot.increment} min`
                  ))}
                </Typography>
              </TableCell>
            </TableRow> */}
            <TableRow>
              <TableCell>
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  Duration
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  color="textSecondary"
                  variant="body2"
                >
                  {schedule && schedule.bookingDuration && schedule.bookingDuration.map((hour: any, i) => (
                    `${i !== 0 ? ', ' : ''}${hour.value} hour`
                  ))}
                </Typography>
              </TableCell>
              {/* <TableRow>
                <TableCell>
                  <Typography
                    color="textPrimary"
                    variant="subtitle2"
                  >
                    Duration
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    {schedule.bookingDuration && schedule.bookingDuration.map((time: any, i) => (
                      `${i !== 0 ? ', ' : ''}${time.value} hour`
                    ))}
                  </Typography>
                </TableCell>
              </TableRow> */}
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  Max Guest Allowed
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  color="textSecondary"
                  variant="body2"
                >
                  {schedule.maxGuest}
                </Typography>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  Items Included
                </Typography>
              </TableCell>
              <TableCell>
                {schedule.purchaseItems && schedule.purchaseItems.map((item) => (
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    {`${item.name} - ${item.currencySymbol}${schedule.maxGuest}, ${item.timeFrame}`}
                  </Typography>
                ))}
              </TableCell>
            </TableRow>
            {schedule.reservationSlots && schedule.reservationSlots.map((slot: any, i) => (
              <TableRow>
                <TableCell>
                  <Typography
                    color="textPrimary"
                    variant="subtitle2"
                  >
                    {`Reservation timings Slot ${i + 1}`}
                  </Typography>
                  {slot.pricePerGame[0].price ? (
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                      sx={{
                        mt: 1
                      }}
                    >
                      Price Per Person
                    </Typography>
                  ) : null}
                  {slot.pricePerHours ? (
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                      sx={{
                        mt: 1
                      }}
                    >
                      Price Per Event
                    </Typography>
                  ) : null}
                </TableCell>
                <TableCell>
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    {`${moment(slot.from).format('h:mm a')} - ${moment(slot.to).format('h:mm a')}, Increment - ${slot.increment} min`}
                  </Typography>
                  {slot.pricePerGame[0].price ? (
                    <>
                      {slot.pricePerGame && slot.pricePerGame.map((ppg: any) => (
                        <Typography
                          color="textSecondary"
                          variant="body2"
                          sx={{
                            mt: 1
                          }}
                        >
                          {`${ppg.type} - $ ${ppg.price}, `}
                          {/* {ppg.items && ppg.items.map((item) => item.name)} */}
                          {`Items Included - ${ppg.items ? ppg.items.map((item) => `${item.name} `) : 'NA'}`}
                        </Typography>
                      ))}
                    </>
                  ) : null}
                  {slot.pricePerHours[0].price ? (
                    <>
                      {slot.pricePerHours[0] && slot.pricePerHours.map((pph: any, j) => (
                        <Typography
                          color="textSecondary"
                          variant="body2"
                          sx={{
                            mt: 1
                          }}
                        >
                          {`${j === 0 ? 'Guest Limit' : 'Additional Guest'} - ${pph.guest}, Price - ${pph.currencySymbol}${pph.price}, `}
                          {/* {ppg.items && ppg.items.map((item) => item.name)} */}
                          {`Items Included - ${pph.items ? pph.items.map((item) => `${item.name} `) : 'NA'}`}
                        </Typography>
                      ))}
                    </>
                    //   <Typography
                    //     color="textSecondary"
                    //     variant="body2"
                    //     sx={{
                    //       mt: 1
                    //     }}
                    //   >
                    //     {`Price - $ ${slot.pricePerHours.price}, Shoes Included - ${slot.pricePerHours.shoes ? 'Yes' : 'No'}`}
                    //   </Typography>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
};

export default PartyEventTabContent;
