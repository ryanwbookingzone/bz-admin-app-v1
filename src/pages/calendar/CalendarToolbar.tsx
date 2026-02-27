import {
  FC,
  forwardRef
} from 'react';
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  ButtonGroup,
  Card,
  Divider,
  Grid,
  IconButton,
  Button,
  Tooltip,
  TextField,
  Typography,
  Chip,
} from '@material-ui/core';
import DesktopDatePicker from '@material-ui/lab/DesktopDatePicker';
import ChevronLeft from 'src/icons/ChevronLeft';
import ChevronRight from 'src/icons/ChevronRight';
import CalendarIcon from 'src/icons/Calendar';
import TrashIcon from 'src/icons/Trash';
import RefreshIcon from '@material-ui/icons/RefreshOutlined';
import BlockIcon from '@material-ui/icons/Block';
import type { CalendarView } from '../../types/calendar';
import BlockSlotsDialogContent from 'src/components/common/BlockSlotsDialogContent';
import { FormDialog } from 'src/components/common/FormDialog';
import { bookingStatesSummary } from 'src/utils/SelectOptions';
import { CalendarToolbarProps, viewOptions } from './utils';
import { useSelector } from 'src/store';
import useCalendarUtils from './useCalendarUtils';

const CalendarToolbar:FC<CalendarToolbarProps> = forwardRef((props, ref) => {
  const {
    outletId,
    openSidebar,
    openWaitlistView,
    searchFilter,
    onFilterChange,
    isMenuOpen,
    onDateNext,
    onDatePrev,
    onDateChange,
    handleViewWaitlist,
    getBookingList,
    getBlockedSlotList,
    refreshCalendar,
    handleUnblockSlots,
    deleteLoader,
    isBlocksLoading,
    handleFreeResource,
    ...other
  } = props;
  const [openBlockSlotDialog, setOpenBlockSlotDialog] = useState<boolean>(false);
  const { venueList, view, date, blockedSlotList, isMobile, isIpad } = useSelector((state) => state.calendar)
  const { handleDateToday: onDateToday, handleViewChange: onViewChange } = useCalendarUtils();

  const handleViewChange = (newView: CalendarView, label): void => {
    if (label === 'Today') {
      onDateToday(ref);
    } else if (onViewChange && label !== 'Today') {
      onViewChange(newView, ref);
    }
  };

  useEffect(() => {
    console.log('blockedSlotList', blockedSlotList);
  }, [blockedSlotList]);

  const handleCalendarRefresh = () => {
    getBookingList(outletId);
    getBlockedSlotList(outletId, true);
  };

  const handleDeleteFilter = () => {
    onFilterChange(false);
  };

  const viewBlockedSlots = () => {
    getBlockedSlotList(outletId, false);
    setOpenBlockSlotDialog(true);
  };

  return (
    <>
      <FormDialog
        open={openBlockSlotDialog}
        title="Blocked Slots"
        handleClose={() => {
          setOpenBlockSlotDialog(false); 
          getBlockedSlotList(outletId, true); 
        }}
      >
        <Grid>
          <BlockSlotsDialogContent 
            date={date}
            venueList={venueList}
            blockedSlotList={blockedSlotList}
            handleDeleteSlots={(slot, index) => handleUnblockSlots(slot, index)}
            outletId={outletId}
            getBlockedSlotList={getBlockedSlotList}
            isBlocksLoading={isBlocksLoading}
          />
        </Grid>
      </FormDialog>
      <Card>
        <Grid
          // alignItems="center"
          container
          // justifyContent="space-between"
          spacing={1}
          md={12}
          {...other}
        >
          {/* <Hidden smDown> */}
          <Grid item md={isMenuOpen && (openSidebar || openWaitlistView) ? 2 : 1} sx={{ textAlign: 'center' }}>
            <ButtonGroup size="small" style={{ marginTop: '3px', marginLeft: '3px' }}>
              <IconButton onClick={onDatePrev} color="default">
                <ChevronLeft fontSize="small" />
              </IconButton>
              <IconButton onClick={onDateNext} color="default">
                <ChevronRight fontSize="small" />
              </IconButton>
            </ButtonGroup>
          </Grid>
          <Grid item md={openSidebar || openWaitlistView ? 3 : 2} sm={4}>
            <DesktopDatePicker
              onChange={(newDate) => onDateChange(newDate)}
              inputFormat={"MMMM d, y"}
              // inputFormat={!isMenuOpen ? "MMMM d, y" : 'MMM d, y'}
              renderInput={(inputProps) => (
                <TextField
                  {...inputProps}
                  variant="standard"
                  type="date"
                  helperText=""
                  error={false}
                  style={{ fontSize: '12px', width: isIpad ? '190px' : '160px' }}
                />
              )}
              value={date}
            />
          </Grid>
          {(isMobile || isIpad) && <Grid item md sm={6} sx={{ float: 'right' }}>
            <Box sx={{ color: 'text.primary' }}>
              {viewOptions.map((viewOption) => {
                const Label = viewOption.label;

                return (
                  <Tooltip
                    key={viewOption.value}
                    title={viewOption.label}
                  >
                    <Button
                      size='medium'
                      type='button'
                      color={
                        (viewOption.value === view && viewOption.label !== 'Today')
                          ? 'primary'
                          : 'inherit'
                      }
                      sx={{ float: 'right', minWidth: 0 }}
                      onClick={() => handleViewChange(viewOption.value, viewOption.label)}
                    >
                      {Label}
                    </Button>
                  </Tooltip>
                );
              })}
            </Box>
          </Grid>}
          <Grid item md sm={7}>
            <Button sx={{ ml: 2 }} onClick={handleViewWaitlist} disabled={outletId === '0' || !outletId} type="button" startIcon={<CalendarIcon fontSize="medium" onClick={handleViewWaitlist} />}>View Reservations</Button>
            <Button sx={{ ml: 2 }} onClick={viewBlockedSlots} disabled={outletId === '0' || !outletId} type="button" startIcon={<BlockIcon fontSize="medium" />}>View Blocked Slots</Button>
            {/* <Button sx={{ ml: 2, color: 'red' }} onClick={handleFreeResource} disabled={outletId === '0' || !outletId} type="button" startIcon={<TrashIcon fontSize="medium" onClick={handleViewWaitlist} />}>Unlock Free Resources</Button> */}
          </Grid>
          {!isMobile && !isIpad && <Grid item md={3} sm={5} sx={{ float: 'right' }}>
            <Box sx={{ color: 'text.primary' }}>
              {viewOptions.map((viewOption) => {
                const Label = viewOption.label;

                return (
                  <Tooltip
                    key={viewOption.value}
                    title={viewOption.label}
                  >
                    <Button
                      size='medium'
                      type='button'
                      color={
                        (viewOption.value === view && viewOption.label !== 'Today')
                          ? 'primary'
                          : 'inherit'
                      }
                      sx={{ float: 'right', minWidth: 0 }}
                      onClick={() => handleViewChange(viewOption.value, viewOption.label)}
                    >
                      {Label}
                    </Button>
                  </Tooltip>
                );
              })}
            </Box>
          </Grid>}
          {/* </Hidden> */}
        </Grid>
        <Divider sx={{ mt: 1 }} />
        <Grid>
          <Grid
            // alignItems="center"
            container
            sx={{ my: 1, ml: 2 }}
            spacing={1}
            md={12}
            sm={12}
            {...other}
          >
            {/* <Hidden smDown> */}
            {bookingStatesSummary && bookingStatesSummary.map((status: any) => (
              <Grid container item xs={2} sm={2}>
                <Grid item md={1} sx={{ mt: 0.5 }}>
                  <Box height="15px" width="15px" bgcolor={status.colour} />
                </Grid>
                <Grid item md sx={{ ml: isIpad ? "8px" : "12px"}}>
                  <Typography variant="body1" color="textSecondary">
                    {status.key}
                  </Typography>
                </Grid>
              </Grid>
            ))}

            {searchFilter ?
              <Grid item md={(isMenuOpen || openSidebar || openWaitlistView) ? 1 : 5}></Grid>
              : <Grid item md={(isMenuOpen || openSidebar || openWaitlistView) ? 3 : 5} sm={3}></Grid>}
            {searchFilter ?
              <Grid item md={(openSidebar || isMenuOpen || openWaitlistView) ? 3 : 2}>
                <Chip
                  label="Clear Search"
                  variant="filled"
                  color="primary"
                  // onClick={handleClick}
                  onDelete={handleDeleteFilter}
                  sx={{ float: 'right', mr: 4 }}
                  size="small"
                />
              </Grid> : null}
            {(outletId === '0' || !outletId) ? null : (
              <Grid
                item
                md={1}
                sm={1}
              >
                <RefreshIcon sx={{ float: 'right', mr: 4, cursor: 'pointer' }} onClick={handleCalendarRefresh} className={refreshCalendar ? "refresh-start" : null} />
              </Grid>
            )}
          </Grid>
        </Grid>
      </Card >
    </>
  );
});

CalendarToolbar.propTypes = {
  children: PropTypes.node,
  outletId: PropTypes.string,
  onAddClick: PropTypes.func,
  onDateNext: PropTypes.func,
  onDatePrev: PropTypes.func,
  onDateToday: PropTypes.func,
  onDateChange: PropTypes.func,
  onViewChange: PropTypes.func,
};

export default CalendarToolbar;
