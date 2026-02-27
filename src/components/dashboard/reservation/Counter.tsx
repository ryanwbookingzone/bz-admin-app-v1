import React, { FC, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Grid,
  Avatar,
  Divider,
  Paper,
  ButtonGroup,
  TextField
} from '@material-ui/core';
import PlusIcon from '../../../icons/Plus';
import MinusIcon from '../../../icons/Minus';
import { useSelector } from '../../../store';
import DeleteDialog from 'src/components/common/DeleteDialog';
import { defaultName } from 'src/constants';


const Counter: FC<any> = (props: any) => {
  const { slot, handleClick, itemName, setResetCounter, resetCounter, name, showItemCount, maxGuest, currentTab, addon, item, counterCount, disableAdd, packageCount, isPackage, maxAddGuestCount, disableCounter } = props;
  const { bookingData } = useSelector((state) => state.calendar);
  const [count, setCount] = useState(0);
  const [addCount, setAddCount] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [guestName, setGuestName] = useState(false);
  const [totalGuests, setTotalGuests] = useState<number>(0);
  const [dialogTitle, setDialogTitle] = useState<string>('');
  const [dialogMsg, setDialogMsg] = useState<string>('');

  useEffect(() => {
    // if (!showItemCount && currentTab === 'PER_GAME') {
    //   setCount(0);
    // } else
    if (counterCount !== undefined) {
      setCount(counterCount);
    }
  }, [showItemCount, counterCount !== count])

  const handleCancel = () => {
    if (currentTab === 'PER_GAME' && totalGuests === maxGuest) {
      setOpenDialog(false);
    } else {
      setOpenDialog(false);
      setCount(0);
    }
  };

  const handleCount = () => {
    if (bookingData && bookingData.items && bookingData.items.length) {
      if (itemName) {
        if (bookingData.items[0].guests && bookingData.items[0].guests.length) {
          const guests = bookingData.items[0].guests;
          var index;
          if (currentTab === 'PER_HOUR') {
            index = guests && guests.findIndex((it: any) => it.name === name);
          } else {
            index = guests && guests.findIndex((it: any) => it.name === name);
          }
          if (index === -1) {
            setOpenDialog(true);
            setDialogTitle("No Guest Added");
            setDialogMsg('Please add a Guest first, in order to add the item');
          }
        } else {
          setOpenDialog(true);
          setDialogTitle("No Guest Added");
          setDialogMsg('Please add a Guest first, in order to add the item');
        }
      } else if (name === defaultName.additional && !itemName && !bookingData.items[0].totalGuests) {
        setCount(0);
        setAddCount(0);
        handleClick(0);
        setOpenDialog(true);
        setDialogTitle("No Package Added");
        setDialogMsg('Please add package first, in order to add additional guests for the package');
      }
    } else {
      if (itemName) {
        setOpenDialog(true);
        setDialogTitle("No Guest Added");
        setDialogMsg('Please add a Guest first, in order to add the item');
      }
    }
  };

  const handleCounter = (add) => {
    if (add) {
      if (addon) {
        setCount(count + 1);
        handleClick(count + 1);
      } else if (currentTab === 'PER_GAME') {
        if (bookingData && bookingData.items && bookingData.items.length) {
          if (bookingData.items[0].guests && bookingData.items[0].guests.length) {
            const guests = bookingData.items[0].guests;
            let temp = 0;
            guests.map((guest) => {
              temp = temp + guest.count;
            });
            setTotalGuests(temp);
            // if (temp === maxGuest) {
            //   setOpenDialog(true);
            //   setDialogTitle("Maximum Guest Limit Exceeded");
            //   setDialogMsg('Maximum guests limit exceed, please do seperate booking for more guests');
            // } else {
            setCount(count + 1);
            handleClick(count + 1);
            handleCount();
            setAddCount(count + 1);
            // }
          } else {
            setCount(count + 1);
            handleClick(count + 1);
            handleCount();
            setAddCount(count + 1);
          }
        } else {
          setCount(count + 1);
          handleClick(count + 1);
          handleCount();
          setAddCount(count + 1);
        }
      } else if (name === defaultName.additional && !itemName && !bookingData.items[0].totalGuests) {
        setOpenDialog(true);
        setDialogTitle("No Package Added");
        setDialogMsg('Please add package first, in order to add additional guests for the package');
      } else {
        setCount(count + 1);
        handleClick(count + 1);
        handleCount();
        setAddCount(count + 1);
      }
    } else {
      // if (count > 0) {
      setCount(count - 1);
      handleClick(count - 1);
      setAddCount(count - 1);
      // }
    }
  };

  useEffect(() => {
    if (resetCounter) {
      setCount(0);
      setAddCount(0);
      setResetCounter(false);
    }
  }, [count, resetCounter, guestName]);

  const checkAddDisable = () => {
    if (disableCounter) {     // show disabled gc on edit
      return true;
    } else if (addon && (count == item.available || item.available < 0)) {
      return true;
    } else if (disableAdd) {
      return true;
    }

    // check for package count
    if (name === 'Package' && !itemName) {
      let packageAllowed = packageCount ? packageCount : 1;
      if (count > packageAllowed || count === packageAllowed) {
        return true;
      }
    }
    return false;
  }

  return (
    <>
      <DeleteDialog
        cancelText="OK"
        // color="error"
        // okText="OK"
        open={openDialog}
        title={dialogTitle}
        handleClose={handleCancel}
        // handleOk={handleConfirm}
        icon
      >
        <Grid>{dialogMsg}</Grid>
      </DeleteDialog>
      <ButtonGroup variant="contained" aria-label="outlined primary button group" sx={{ height: '35px', border: 'Background' }}>{/* removed mr:2 */}
        <Button style={{ borderRadius: '5px', color: 'black', backgroundColor: (disableCounter || count === 0 || (name === 'Package' && count < 2 && !itemName)) ? '#7e7e7e' : '#BCBCBC', fontSize: '20px', width: '20px' }} className='bz-button-minus' type='button' disabled={disableCounter || count === 0 || (name === 'Package' && count < 2 && !itemName)} onClick={() => handleCounter(false)} >-</Button>
        {isPackage && name === defaultName.additional ? <TextField
          autoComplete="off"
          fullWidth
          name={name}
          onChange={(e) => {
            if(!/\D/.test(e.target.value)) {
              setCount(e.target.value ? parseFloat(e.target.value) : 0);
              setAddCount(e.target.value ? parseFloat(e.target.value) : 0);
              handleClick(e.target.value ? parseFloat(e.target.value) : e.target.value)
              handleCount()
            }
            }}
          value={addCount && !maxAddGuestCount.error ? addCount : counterCount}
          variant="standard"
          className='bz-counter-typography'
        />: <Typography className='bz-counter-typography' variant="body2" color='textPrimary' sx={{ borderRadius: '6px', textAlign: 'center', pt: 1 }}>{counterCount !== undefined ? counterCount : count}</Typography>}
        <Button style={{ borderRadius: '5px', color: 'black', backgroundColor: (disableCounter || disableAdd || (addon && (item.available < 0 || item.available === 0 || item.available === count))) ? '#7e7e7e' : '#BCBCBC', fontSize: '20px', width: '20px' }} className='bz-button-plus' type='button' disabled={checkAddDisable()} onClick={() => handleCounter(true)} >+</Button>
      </ButtonGroup>
    </>
  );
};

export default Counter;
