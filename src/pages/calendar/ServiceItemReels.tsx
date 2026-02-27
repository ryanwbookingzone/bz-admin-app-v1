import { Box, Avatar, Typography, Skeleton, Grid, Tooltip, IconButton } from '@material-ui/core';
import { FC, ChangeEvent, useState, useEffect, useRef } from 'react';
import InfoIcon from '../../icons/InformationCircle';

interface ReelProps {
  values: any;
  planList: any;
  currentPlanId: string;
  handleChipClick: any;
  isPlanLoading: boolean;
  planDetails: any;
  details: any;
  enablePlanClick: boolean;
};

const ServiceItemReels: FC<ReelProps> = (props: ReelProps) => {
  const { values, planList, currentPlanId, handleChipClick, isPlanLoading, planDetails, details, enablePlanClick } = props;

  const getPlanDescription = () => {
    return (
      <Typography>
        <div>{`Max Game - ${details.maxGame}.`}</div>
        <div>{`Min-Max Guest/lane - ${details.minGuest !== '' ? details.minGuest : 'N/A'}-${details.maxGuest}.`}</div>
        <div>{`Per game duration - ${details.perGameDuration ? `${details.perGameDuration} minutes` : 'NA'}`}</div>
        <div>{`Max Guest/lane - ${details.maxGuest}`}</div>
        <div>{details && details.purchaseItems && details.purchaseItems.length !== 0 ? details.purchaseItems.map((item) => `${item.name} - ${item.timeFrame === 'PER' ? 'Per Hour/ Per Event' : 'All Day'}`) : null}</div>
        {planDetails && planDetails.richDescription ?
          <div dangerouslySetInnerHTML={{ __html: planDetails.richDescription }} />
          : planDetails.description && planDetails.description.split("\n").map((i, key) => {
            return <div key={key}>{i}</div>;
          })}
      </Typography >);
  };

  const getPlans = (values) => {
    let slots = [];
    if (isPlanLoading) {
      // <Skeleton variant="rectangular" width="132px" height="204px" />
      for (var i = 0; i < 3; i++) {
        slots.push(
          <Box
            className='deal-reels'
            sx={{ mr: 2 }}
          >
            <Skeleton variant="rectangular" width="132px" height="204px" />
          </Box>
        );
      };
    } else {
      {
        planList && planList.map((plan) => {
          const enableClick = enablePlanClick;
          const isCurrentLoading = !enablePlanClick && plan.id === currentPlanId;
          const isInactive = !enableClick && plan.id !== currentPlanId;
        
          slots.push(
            <Box
              key={plan.id}
              className={`${plan.id === currentPlanId ? 'deal-reels-highlighted' : 'deal-reels'} ${isCurrentLoading ? 'pulse-animation' : ''}`}
              sx={{
                mr: 2,
                cursor: enableClick ? 'pointer' : 'not-allowed',
                opacity: isInactive ? 0.4 : 1,
                pointerEvents: isInactive ? 'none' : 'auto',
                position: 'relative',
                transition: 'opacity 0.3s ease, transform 0.3s ease',
              }}
              onClick={() => {
                if (enableClick) handleChipClick(plan.id, 'plan', false);
              }}
            >
              <Avatar
                variant="square"
                sx={{
                  width: plan.id === currentPlanId ? '128px' : '132px',
                  minHeight: plan.fullImageUrl ? '204px' : '150px',
                  height: plan.fullImageUrl ? '100%' : '150px',
                }}
              >
                <img
                  src={plan.fullImageUrl ? plan.fullImageUrl : plan.imageUrl}
                  alt={plan.title}
                  style={{
                    width: plan.id === currentPlanId ? '128px' : '132px',
                    minHeight: plan.fullImageUrl ? '204px' : '150px',
                    height: plan.fullImageUrl ? '100%' : '150px',
                    borderTopLeftRadius: '8px',
                    borderTopRightRadius: '8px',
                  }}
                />
              </Avatar>
              {!plan.fullImageUrl && (
                <Typography
                  sx={{
                    fontWeight: 'bold',
                    textAlign: 'center',
                    mt: 1,
                    color: 'white',
                    whiteSpace: 'initial',
                  }}
                  variant="body2"
                >
                  {plan.title}
                </Typography>
              )}
            </Box>
          );
        });             
      }

    }

    return slots;
  };

  const getReelSkeleton = () => {
    let slots = [];
    for (var i = 0; i < 3; i++) {
      slots.push(
        <Box
          className='deal-reels'
          sx={{ mr: 2 }}
        >
          <Skeleton variant="rectangular" width="132px" height="204px" />
        </Box>
      );
    };

    return slots;
  };

  return (
    <>
      <Grid container sx={{ mr: 0 }}>
        <Grid item md={11}>
          <Box sx={{ mt: 1 }}>
            <Typography
              color="textSecondary"
              variant="subtitle1"
              sx={{ fontWeight: 'bold' }}
            >
              Select Plan
            </Typography>
          </Box>
        </Grid>
        <Grid item md={1}>
          {(details) ?
            <>
              <Tooltip title={getPlanDescription()}>
                <IconButton
                  sx={{ float: 'right' }}
                >
                  <InfoIcon />
                </IconButton>
              </Tooltip>
            </>
            : null}
        </Grid>
      </Grid>
      <Box sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', display: 'flex' }}>
        {getPlans(values)}
      </Box>
    </>
  );

}

export default ServiceItemReels;