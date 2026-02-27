import React, { FC, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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

interface MembershipPlanListProps {
  plan: any;
}

const MembershipTabContent: FC<MembershipPlanListProps> = (props: MembershipPlanListProps) => {
  // const { settings } = useSettings();
  const { plan } = props;
  const params = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('plan = ', plan);
    console.log('params=', params);
  }, []);

  const onEditClick = () => {
    navigate(`/app/outlets/${params.outletId}/membership/edit-plan`, {
      state: {
        planDetail: plan
      }
    });
    console.log('plan = ', plan);
  };

  return (
    <>
      <Grid
        container
        spacing={2}
      >
        {(user.role !== 'ADM') ? (
          <Grid
            item
            md={12}
          >
            <Box sx={{ mt: 2 }}>
              <Button
                color="primary"
                size="small"
                startIcon={<PencilAltIcon />}
                variant="contained"
                sx={{ float: 'right' }}
                onClick={onEditClick}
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
            boxShadow={3}
            sx={{ width: '60%', height: '170px' }}
            borderRadius={1}
          >
            <Avatar
              variant="rounded"
              sx={{ width: '380px', height: '170px' }}
            >
              <img
                alt="Membership"
                src={plan.imageUrl}
                style={{ width: '380px', height: '170px' }}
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
            <TableRow>
              <TableCell>
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  Max Guest
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  color="textSecondary"
                  variant="body2"
                >
                  {plan.maxGuest}
                  {/* {plan && plan.duration && plan.duration.map((month: any, i) => (
                    `${i !== 0 ? ', ' : ''}${month.label}`
                  ))} */}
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
                {plan.purchaseItems && plan.purchaseItems.map((item) => (
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    {`${item.name} - ${item.currencySymbol}${item.price}`}
                  </Typography>
                ))}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  Price Per Person
                </Typography>
              </TableCell>
              <TableCell>
                {plan.pricePerGuest && plan.pricePerGuest.map((item) => (
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    {`${item.customer} -  Price Annually - ${item.currencySymbol}${item.priceAnnually}, Price Monthly - ${item.currencySymbol}${item.priceMonthly}`}
                  </Typography>
                ))}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </>
  );
};

export default MembershipTabContent;
