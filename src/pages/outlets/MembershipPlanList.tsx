import React, { FC, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Tooltip,
  Typography,
  Button
} from '@material-ui/core';
import useAuth from 'src/hooks/useAuth';
import { Spinner } from 'src/components/common';
import PlusIcon from '../../icons/Plus';
import ChevronRightIcon from '../../icons/ChevronRight';
import MembershipTabContent from './MembershipTabContent';
import { Asf } from '../../services';

interface MembershipPlanListProps {
  outletId: string;
}

const MembershipPlanList: FC<MembershipPlanListProps> = (props: MembershipPlanListProps) => {
  // const { settings } = useSettings();
  const { outletId } = props;
  const navigate = useNavigate();
  const { user } = useAuth();
  const [planList, setPlanList] = useState<any[]>([]);
  const [planDetail, setPlanDetail] = useState<{}>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const handleSelectedSchedule = (i, value) => {
    console.log('val', i);
    setPlanDetail(value);
    setSelectedIndex(i);
  };

  const getMembershipPlanList = async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getMembershipPlanList(outletId);
      setPlanList(response.membershipPlans);
      setPlanDetail(response.membershipPlans[0]);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    getMembershipPlanList();
    console.log('plandetail= ', planDetail);
    console.log('outletid = ', outletId);
  }, []);

  const handleAddMembershipPlan = () => {
    navigate(`/app/outlets/${outletId}/membership/create-plan`, {
      state: {
        membershipDetail: props,
      }
    });
  };

  return (
    <>
      <Spinner show={isLoading} />
      <Grid
        container
        spacing={2}
        sx={{ mt: 2 }}
      >
        <Grid
          item
          md={3}
        >
          {(user.role !== 'ADM') ? (
            <Box sx={{ py: 2 }}>
              <Button
                color="primary"
                size="small"
                // component={RouterLink}
                // to={`/outlets/${outletId}/membership/create-plan`}
                startIcon={<PlusIcon />}
                variant="contained"
                onClick={handleAddMembershipPlan}
              >
                Add Plan
              </Button>
            </Box>
          ) : null}
          {planList.length ? (
            <Card>
              <List>
                {planList.map((plan, i) => (
                  <ListItem
                    divider={i < planList.length - 1}
                    key={plan.id}
                    onClick={() => handleSelectedSchedule(i, plan)}
                    selected={selectedIndex === i}
                  >
                    <ListItemText>
                      <Typography
                        color="textPrimary"
                        variant="subtitle2"
                      >
                        {plan.title}
                      </Typography>
                    </ListItemText>
                    <ListItemSecondaryAction>
                      <Tooltip
                        title="View"
                        disableHoverListener
                      >
                        <IconButton
                          edge="end"
                          onClick={() => handleSelectedSchedule(i, plan)}
                        >
                          <ChevronRightIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Card>
          ) : (
            <Typography
              color="textPrimary"
              variant="subtitle2"
            >
              No plans added
            </Typography>
          )}
        </Grid>
        {planList.length ? (
          <Grid
            item
            md={9}
          >
            <MembershipTabContent plan={planDetail} />
          </Grid>
        ) : null}
      </Grid>
    </>
  );
};

export default MembershipPlanList;
