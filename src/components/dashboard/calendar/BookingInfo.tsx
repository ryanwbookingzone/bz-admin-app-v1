import { FC, useEffect } from 'react';
import moment from 'moment-timezone';
import {
  Box,
  Typography,
  Grid,
  Divider,
  TextField,
  Chip
} from '@material-ui/core';
import PendingIcon from '../../../icons/Exclamation';
import { bookingStatusList, defaultName, defaultRegion } from 'src/constants';
import { Utils } from 'src/services/Utils';
import AddonStatus from './AddonStatus';
import AddAddon from 'src/components/common/AddAddon';
import { useSelector } from '../../../store';

const BookingInfo: FC<any> = (props) => {
  const {
    currentTab,
    edit,
    booking, currentVenue,
    selectedTheme,
    serviceCat,
    handleChipClick,
    venueResources,
    availableResources,
    planDetails,
    getReservationDetails,
    extraGuest,
    isUpdateError,
    isCalendar,
    handleAddonPopover,
    planQuestions
  } = props;

  useEffect(() => {
    // console.log('')
  }, [booking]);

  const getTotalPrice = (booking: any) => {
    let total = 0;
    // booking && booking.paymentDetails && booking.paymentDetails.depositDetails.amount > booking.paymentDetails.depositDetails.total ? booking.paymentDetails.depositDetails.amount : booking.paymentDetails.depositDetails.total
    if (booking && booking.paymentDetails && booking.paymentDetails.depositDetails.amount > booking.paymentDetails.depositDetails.total) {
      total = booking.paymentDetails.depositDetails.amount;
    } else {
      total = booking.paymentDetails.depositDetails.total;
    }
    if (booking && booking.paymentDetails && booking.paymentDetails.addon && booking.paymentDetails.addon.total) {
      total = total + booking.paymentDetails.addon.total;
    }
    return total;
  };

  const checkVenue = (venue, currentV) => {
    if (currentV && currentV.length) {
      const index = currentV.findIndex((ven) => venue === ven.id);
      if (index !== -1) {
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  };

  const checkDisabledVenue = (venue) => {
    let index = -2;
    index = availableResources && availableResources.findIndex((ven) => ven.id === venue);
    if (index === -1) {
      return true;
    }
    return false;
  };

  const getSidebarHeight = () => {
    let height: string;
    if (currentTab === 'customer') {
      if (edit) {
        if (booking && booking.sessionStatus) {
          height = '288px';
        } else if (booking && booking.packageStatus && booking.additionalGuestData) {
          height = '390px';
          if (booking.isPackageSession) {
            height = '250px';
          }
        } else {
          if (booking && booking.serviceItemId) {
            height = '435px';
          } else {
            height = '550px';
          }
        }
      } else {
        height = '500px';
      }
    } else if (currentTab === 'booking') {
      if (edit) {
        if (booking && booking.serviceItemId) {
          if (!isCalendar) {
            height = '50vh';
          } else if (booking.customerDetails.guestHonorName) {
            height = '350px';
          } else if (planQuestions && planQuestions.length) {
            height = '350px';
          } else {
            height = '420px';
          }
        } else {
          if (booking.customerDetails.guestHonorName) {
            height = '350px'
          } else {
            height = '420px';
          }
        }
      } else {
        if (booking.customerDetails.guestHonorName) {
          height = '290px'
        } else {
          height = '360px';
        }
      }
    }
    return height;
  };

  return (
    <>
      {booking ? (
        <>
          <Box sx={{ overflow: 'auto', mt: 0, height: getSidebarHeight(), paddingBottom: !isCalendar ? "8px" : "0px" }}>
            {booking.serviceConfigId ?
              <>
                <Grid item md={8} sx={{ mx: 1, mt: 2 }}>
                  <Typography sx={{ ml: 1 }} variant="body2" color="textSecondary" >{`${booking.serviceItemType} - ${booking.planName}`}</Typography>
                </Grid>
                <Divider variant="middle" flexItem />
              </>
              : null}
            <Grid item md={12} sx={{ mx: 1, mt: 2 }}>
              <Typography sx={{ ml: 1 }} variant="body2" color="textSecondary" >{`(${moment(booking.date).tz(booking.region ? booking.region : defaultRegion).format('MMMM D, y')}), ${booking.serviceConfigId && !(Utils.getBoolean(booking.sessionStatus)) && !(Utils.getBoolean(booking.isPackageSession)) ? booking.slot : ''} ${booking.serviceConfigId && !(Utils.getBoolean(booking.sessionStatus)) && !(Utils.getBoolean(booking.isPackageSession)) ? (booking.planType === 'PER_GAME' ? defaultName.event : defaultName.hour) : ''} ${booking.serviceConfigId && !(Utils.getBoolean(booking.sessionStatus)) && !(Utils.getBoolean(booking.isPackageSession)) ? ',' : ''} ${(Utils.getBoolean(booking.sessionStatus)) || (Utils.getBoolean(booking.isPackageSession)) ? `${moment(booking.start).tz(booking.region ? booking.region : defaultRegion).format('hh:mm A')} - ${moment(booking.end).tz(booking.region ? booking.region : defaultRegion).format('hh:mm A')}` : moment(booking.start).tz(booking.region ? booking.region : defaultRegion).format('hh:mm A')}`}</Typography>
            </Grid>
            <Divider variant="middle" flexItem />
            {booking && booking.serviceConfigId ?
              <>
                <Grid item md={12} sx={{ mx: 1, mt: 2 }}>
                  <Typography sx={{ ml: 1 }} variant="body2" color="textSecondary">
                    {booking.guests && booking.guests.length && booking.guests.map((item) => (
                      <div>
                        {`${item.name ? item.name : 'Guest'} - ${item.count}${item.itemsIncluded && item.itemsIncluded.length ? item.itemsIncluded.map((it) => `, ${it.name} - ${it.count} `) : ''}${item.gameCardIncluded && item.gameCardIncluded.length ? item.gameCardIncluded.map((it) => `, ${it.name} - ${it.count} `) : ''}`}
                      </div>
                    ))}
                  </Typography>
                </Grid>
                <Divider variant="middle" flexItem />
              </>
              : null}
            {booking.addonItems && booking.addonItems.length ? <><Grid item md={8} sx={{ mt: 3 }}>
              <Typography sx={{ m: 2, mb: 0, fontWeight: 'bold' }} variant="body2" color="textPrimary" >Add ons</Typography>
            </Grid>
              {booking && booking.addonItems && booking.addonItems.length && currentTab === 'booking' ?
                <AddonStatus
                  booking={booking} getReservationDetails={getReservationDetails}
                /> :
                <>
                  {booking.addonItems.map((item: any) => <><Grid item md={8} sx={{ mx: 1, mt: 2 }}>
                    <Typography sx={{ ml: 1 }} variant="body2" color="textSecondary" >{`${item.name} - ${item.count} ${item.isRefunded ? '(refunded)' : ''}`}</Typography>
                  </Grid>
                    <Divider variant="middle" flexItem /></>)}
                </>}
            </> : null}

            <Box sx={{ mb: 1, mt: '16px', mx: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1 }}>
              <Grid container spacing={1} md={12} xs={12} sm={12}>
                <Grid item md sm={8}>
                  <Typography
                    sx={{ mt: 1 }}
                    variant="body2"
                    color="textPrimary"
                  >
                    Total Amount
                  </Typography>
                </Grid>
                <Grid item md sm={4}>
                  {/*HOTFIX: Cannot read properties of undefined (reading 'grandTotalWAddon')[BookingInfo.tsx:164:210]*/}
                  {
                    booking.paymentDetails && booking.paymentDetails.depositAmounts
                      && booking.paymentDetails.depositAmounts.grandTotalWDiscount !== undefined
                      ?
                      <Typography sx={{ mx: 2, mt: 1, fontWeight: 'bold', float: "right" }} variant="h6" color="textPrimary">
                        $ {!!booking.paymentDetails.isTipIncluded ? Utils.formatPrice(booking.paymentDetails.depositAmounts.grandTotalWTip ? booking.paymentDetails.depositAmounts.grandTotalWTip : booking.paymentDetails.depositAmounts.grandTotalWAddonWTip) : Utils.formatPrice(booking.paymentDetails.depositAmounts.grandTotalWDiscount)}
                      </Typography>
                      : booking.paymentDetails
                      &&
                      booking.paymentDetails.depositAmounts
                      &&
                      <Typography sx={{ mx: 2, mt: 1, fontWeight: 'bold', float: "right" }} variant="h6" color="textPrimary">
                        {`$${booking.serviceConfigId || booking.serviceItemType === 'GIFT_CARD' ? !!booking.paymentDetails.isTipIncluded ? Utils.formatPrice(booking.paymentDetails.depositAmounts.grandTotalWAddonWTip) : Utils.formatPrice(booking.paymentDetails.depositAmounts.grandTotalWAddon) : Utils.formatPrice(booking.paymentDetails.depositAmounts.addonAmount + booking.paymentDetails.depositAmounts.addonTax)}`}
                      </Typography>
                  }
                </Grid>
              </Grid>
              <Grid item md={12} sm={12}>
                <Typography variant="body2" color="textSecondary" sx={{ fontStyle: "italic" }}>(Including Tax & Charges)</Typography>
              </Grid>
              {extraGuest && extraGuest.count ? <Grid container spacing={1} md={12}>
                <Grid item md sm>
                  <Typography variant="body2" color="textSecondary" sx={{ fontStyle: "italic" }}>Additional Guest</Typography>
                </Grid>
                <Grid item md sm>
                  <Typography variant="body2" color="textSecondary" sx={{ float: "right", fontStyle: "italic" }}>${Utils.formatPrice(extraGuest.amount * (booking.slot ? booking.slot : 1))}</Typography>
                </Grid>
              </Grid> : null}
            </Box>
            {edit && booking.status === '' ?
              <Grid container md={12}>
                <Grid item md={1} sx={{ ml: 2 }}>
                  <PendingIcon color="error" cursor='pointer' sx={{ height: '20px', width: '20px', mt: 1 }} />
                </Grid>
                <Grid item md={8}>
                  <Typography variant="body2" color="error" sx={{ fontStyle: "italic", mt: 1 }}>Payment Pending</Typography>
                </Grid>
              </Grid> : null}
            {booking.serviceConfigId && serviceCat ?
              <>
                <Grid sx={{ m: 1, my: 2 }}>
                  <Typography sx={{ m: 1, fontWeight: 'bold' }} variant="body2" color="textPrimary" >Assign Venue</Typography>
                </Grid>
                <Grid
                  container
                  md={10}
                // spacing={1}
                // sx={{ mx: 1, my: 1 }}
                >
                  <Grid
                    item
                    md={9}
                    sx={{ ml: 1 }}
                  >
                    <TextField
                      label="Service Category"
                      defaultValue={serviceCat}
                      variant="outlined"
                      disabled
                    />
                  </Grid>
                </Grid>
              </> : null}
            {booking && booking.serviceConfigId && booking.serviceDescription && booking?.serviceDescription.length ?
              <>
                <Grid>
                  <Typography sx={{ m: 2, fontWeight: 'bold' }} variant="body2" color="textPrimary" >Description</Typography>
                </Grid>
                <Grid item md={8} sx={{ mx: 1, mt: 2 }}>
                  <Typography sx={{ ml: 1 }} variant="body2" color="textSecondary" >
                    {booking.serviceDescription && booking.serviceDescription.length && booking.serviceDescription.map((book, i) => (
                      <>
                        {i !== 0 ? ', ' : null}{book}
                      </>
                    ))}
                  </Typography>
                </Grid>
              </> : null}
            <Divider variant="middle" flexItem />
            {booking.serviceConfigId ?
              <>
                <Grid>
                  <Typography sx={{ m: 2, mb: 0, fontWeight: 'bold' }} variant="body2" color="textPrimary" >Venue Type</Typography>
                </Grid>
                {currentTab === 'customer' ? <Grid>
                  <Typography sx={{ ml: 2, mb: 2, fontStyle: 'italic' }} variant="body2" color="textSecondary" >No. of Resources Required - {booking && booking.venueServiceCount}</Typography>
                  {isUpdateError ? <Typography sx={{ ml: 2, mt: 0, mb: 2, fontStyle: 'italic' }} variant="body2" color="error" >{isUpdateError}</Typography> : null}
                </Grid> : null}
                {(edit === false) ?
                  <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', flexWrap: 'nowrap', WebkitFlexWrap: 'nowrap' }}>
                    {booking.resourceIds && booking.resourceIds.length ?
                      booking.resourceIds.map((resource) => (
                        <Chip style={{ borderRadius: '6px', fontSize: '15.5px', fontWeight: 'normal' }} sx={{ ml: 2, mb: 2, borderRadius: 0 }} color='primary' variant='filled' label={resource} />
                      ))
                      : <div><Typography variant="body2" color="textSecondary" sx={{ mx: 2 }}>No Venue Resource Alloted</Typography></div>}
                  </Grid> : (
                    <>
                      {currentTab === 'booking' ? (
                        <>
                          {booking.resourceIds && booking.resourceIds.length ? (
                            <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', flexWrap: 'nowrap', WebkitFlexWrap: 'nowrap' }}>
                              {booking.resourceIds.map((resource) => (
                                <Chip style={{ borderRadius: '6px', fontSize: '15.5px', fontWeight: 'normal' }} sx={{ ml: 2, my: 2, borderRadius: 0 }} color='primary' variant='filled' label={resource} />
                              ))}
                            </Grid>
                          ) : <div><Typography variant="body2" color="textSecondary" sx={{ mx: 2 }}>No Venue Resource Alloted</Typography></div>}
                        </>
                      ) : (
                        <>
                          {planDetails ?
                            <>
                              {booking.status === bookingStatusList.wait || booking.status === bookingStatusList.success || booking.status === bookingStatusList.initiated ? (
                                <>
                                  <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', flexWrap: 'nowrap', WebkitFlexWrap: 'nowrap' }}>
                                    {booking.resourceIds && booking.resourceIds.length ? (<>
                                      {booking.resourceIds.map((resource) => (
                                        <Chip style={{ borderRadius: '6px', fontSize: '15.5px', fontWeight: 'normal' }} sx={{ ml: 2, mb: 2, borderRadius: 0 }} color='primary' variant={checkVenue(resource, currentVenue) ? 'filled' : 'outlined'} disabled={checkDisabledVenue(resource)} label={resource} onClick={() => handleChipClick(resource)} />
                                      ))}
                                    </>) : null}
                                    {venueResources && venueResources.length ? (
                                      <>
                                        {venueResources.map((resource) => {
                                          let a = 'abz'
                                          return (
                                            <Chip
                                              sx={{ ml: 2, mb: 2, borderRadius: 0 }}
                                              variant={checkVenue(resource.id, currentVenue) ? 'filled' : 'outlined'}
                                              color="primary"
                                              style={{ borderRadius: '6px', fontSize: '15.5px', fontWeight: 'normal' }}
                                              onClick={() => handleChipClick(resource)}
                                              label={resource.id}
                                            // disabled={checkDisabledVenue(resource)}
                                            />
                                          );
                                        })}
                                      </>) : <div><Typography variant="body2" color="textSecondary" sx={{ mx: 2 }}>{venueResources && venueResources.length ? null : 'No Venue Resource Available'}</Typography></div>}
                                  </Grid>
                                </>
                              ) : <>
                                <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', flexWrap: 'nowrap', WebkitFlexWrap: 'nowrap' }}>
                                  {booking.resourceIds && booking.resourceIds.length ?
                                    booking.resourceIds.map((resource) => (
                                      <Chip sx={{ ml: 2, mb: 2, borderRadius: 0 }} color='primary' variant={checkVenue(resource, currentVenue) ? 'filled' : 'outlined'} style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }} label={resource} onClick={() => handleChipClick(resource)} />
                                    )) : null}
                                </Grid>
                              </>
                              }
                            </> :
                            <div><Typography variant="body2" color="textSecondary" sx={{ mx: 2 }}>{venueResources && venueResources.length ? null : 'Plan not available for selected time and date'}</Typography></div>}
                        </>)}
                    </>
                  )}
              </>
              : null}
            {currentTab === 'customer' ? <AddAddon handleAddonPopover={handleAddonPopover} edit={true} /> : null}
          </Box>
        </>
      ) : null
      }
    </>
  );
};

export default BookingInfo;