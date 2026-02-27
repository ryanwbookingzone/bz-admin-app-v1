import { Box, Grid, IconButton, Button } from '@material-ui/core';
import React, { useRef } from 'react';
import TrashIcon from '../../../icons/Trash';
import ArrowForward from '../../../icons/ChevronRight';
import ArrowBack from '../../../icons/ChevronLeft';
import DisableIcon from '@material-ui/icons/VisibilityOff';
import EnableIcon from '@material-ui/icons/Visibility';

const SpecialDates = ({
  values,
  index,
  scheduleType,
  singleDateIndex,
  handleSelectedSchedule,
  handleDeleteSingleDates,
  getDatesBtnText
}) => {
  const scrollContainerRef = useRef(null);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -100 : 100;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <Box sx={{ py: 2, position: 'relative' }}>
      <IconButton
        onClick={() => {
          scroll('left');
          scrollContainerRef.current.style.pointerEvents = 'none';
          setTimeout(() => {
            scrollContainerRef.current.style.pointerEvents = 'auto';
          }, 300);
        }}
        color="primary"
        size="medium"
        sx={{ position: 'absolute', left: 0, zIndex: 1 }}
      >
        <ArrowBack />
      </IconButton>

      <Grid container alignItems="center">
        <Box
          ref={scrollContainerRef}
          sx={{
            display: 'flex',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
            width: 'calc(100% - 100px)',
            marginLeft: '48px',
            paddingRight: '24px',
            '&::-webkit-scrollbar': {
              display: 'none',
            },
            '&:hover::-webkit-scrollbar': {
              display: 'block',
            },
            scrollbarWidth: 'none',
            '&:hover': {
              scrollbarWidth: 'thin',
            },
          }}
        >
          {/* Default Date Range Button */}
          <Button
            color="primary"
            type="button"
            size="medium"
            variant={scheduleType === 'default' ? 'contained' : 'outlined'}
            sx={{
              mr: 2,
              opacity: values.schedules[index].dateRange[0].isActive ? 1 : 0.5,
              mb: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              maxWidth: '200px',
              minWidth: "100px"
            }}
            onClick={() => handleSelectedSchedule('default')}
            disabled={!values.schedules[index].dateRange[0].isActive}
            startIcon={
              values.schedules[index].dateRange[0].isActive ? <EnableIcon /> : <DisableIcon />
            }
          >
            Default
          </Button>


          {/* Single Dates */}
          {values.schedules[index].isSingleDates &&
            values.schedules[index].singleDates &&
            values.schedules[index].singleDates.map((sd, i) => (
              <Box key={i} sx={{ mr: 2 }}>
                <Button
                  color="primary"
                  type="button"
                  size="medium"
                  variant={scheduleType === 'single' && singleDateIndex === i ? 'contained' : 'outlined'}
                  onClick={() => handleSelectedSchedule('single', i)}
                >
                  {getDatesBtnText(sd.dates)}
                </Button>
                {i > 0 && (
                  <IconButton
                    onClick={() => handleDeleteSingleDates(i)}
                    color="secondary"
                    sx={{ py: 0 }}
                  >
                    <TrashIcon fontSize="medium" />
                  </IconButton>
                )}
              </Box>
            ))}
        </Box>

        <IconButton onClick={() => scroll('right')} size="medium" color="primary" sx={{ position: 'absolute', right: 0, zIndex: 1 }}>
          <ArrowForward />
        </IconButton>
      </Grid>
    </Box>
  );
};

export default SpecialDates;
