import React, { FC, useEffect, useState } from 'react';
import { Chip } from "@material-ui/core";
import { useSelector, useDispatch } from 'src/store';
import { setBookingData, setBookingItem } from '../../slices/calendar';

const VenueResources: FC<any> = (props: any) => {
  const { resource, currentVenue, updateCurrentVenue, venueAvailList, isLaneUpdate, editBooking } = props;
  const { bookingData, bookingItem } = useSelector((state) => state.calendar);
  const dispatch = useDispatch();

  // this function is to check venue
  const checkVenue = (venue, currentVenue) => {
    if (currentVenue && currentVenue.length) {
      const index = currentVenue.findIndex((ven) => venue === ven);
      if (index !== -1) {
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  };

  // this function is to check the lane assigned in the booking is available on update
  const checkAvailability = (resourceId: string, venueAvailList: any, isLaneUpdate: boolean) => {
    if (venueAvailList[0].venueResource && venueAvailList[0].venueResource.length) {
      const index = venueAvailList[0].venueResource.findIndex((venue) => venue.id === resourceId);
      if (index === -1 && isLaneUpdate) {
        return true;
      }
    } else {
      if (isLaneUpdate) {
        return true;
      }
    }
    return false;
  };

  // this function is to handle click event of venue resource
  const handleVenueClick = (val) => {
    let currVenue = currentVenue ? currentVenue : [];
    if (currVenue) {
      const index = currVenue.findIndex((ven) => val.id === ven || val === ven);
      if (index === -1) {
        if (currVenue.length < bookingItem.venueServiceCount) {
          updateCurrentVenue([...currVenue, val.id]);
        }
      } else {
        let ven = [...currVenue];
        ven.splice(index, 1);
        updateCurrentVenue(ven);
      }
    } else {
      updateCurrentVenue([...currVenue, val.id]);
    }
    updateVenueResources(val);
  };

  // This function is to update the venue resources in booking data
  const updateVenueResources = (val: any, tbData?: any) => {
    if (bookingData && bookingData.items && bookingData.items.length) {
      const tbd = tbData ? tbData : JSON.parse(JSON.stringify(bookingData));
      tbd.items[0].resourceIds = tbd.items[0].resourceIds ? tbd.items[0].resourceIds : [];
      const index = tbd.items[0].resourceIds.findIndex((ven) => val.id === ven.id || val.id === ven);
      if (index === -1) {
        if (tbd.items[0].resourceIds.length < bookingData.items[0].venueServiceCount) {
          tbd.items[0].resourceIds = [...tbd.items[0].resourceIds, val.id];
        }
      } else {
        tbd.items[0].resourceIds.splice(index, 1);
      }
      dispatch(setBookingItem(tbd.items[0]));
      dispatch(setBookingData(tbd));
    }
  };

  return (
    <>
      <Chip
        variant={checkVenue(resource.id, currentVenue) ? 'filled' : 'outlined'}
        color="primary"
        onClick={() => handleVenueClick(resource)}
        label={resource.id}
        style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
        sx={{ mb: 1, mt: '4px', mr: 2, px: 0 }}
        size="medium"
        disabled={venueAvailList !== undefined ? checkAvailability(resource.id, venueAvailList, isLaneUpdate) : false}
      />
    </>
  );
};

export default VenueResources;
