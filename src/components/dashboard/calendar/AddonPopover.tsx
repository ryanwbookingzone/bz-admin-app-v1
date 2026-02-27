import { Box, Container, Grid, Table, TableCell, TableHead, TableRow, TableBody, InputAdornment, TextField, Typography, IconButton, TablePagination, Button, Skeleton, Avatar, Divider } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import useAuth from 'src/hooks/useAuth';
import useSettings from 'src/hooks/useSettings';
import { Asf } from 'src/services';
import Counter from '../reservation/Counter';
import { setAddonAlertData, setBookingData, setBookingItem } from 'src/slices/calendar';
import { useDispatch, useSelector } from 'src/store';
import { Utils } from 'src/services/Utils';
import { LoadingButton } from '@material-ui/lab';
import { useSnackbar } from 'notistack';
import { addonStatus, bookingStatusColor, bookingStatusList } from 'src/constants';
import moment from 'moment';
import SearchIcon from "@material-ui/icons/Search";

const AddonPopover = (props: any) => {
  const { date, outletDetail, businessId, booking, openAddon, customerValues, handleProceedClick, isFormSubmitted, handleAddonPopover, isEdit, handleAddonPayment, getReservationDetails } = props;
  const { bookingData, isIpad, isMobile } = useSelector((state) => state.calendar);
  const dispatch = useDispatch();
  const { settings } = useSettings();
  const params: any = useParams();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [addonList, setAddonList] = useState<any>();
  const [tagList, setTagList] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [addonAmounts, setAddonAmounts] = useState<any>();
  const [currentTag, setCurrentTag] = useState<string>();
  const [filteredList, setFilteredList] = useState<any>();
  const [showMore, setShowMore] = useState<any>([]);
  const [newAddons, setNewAddons] = useState<any>([]);
  const [addonCounts, setAddonCounts] = useState<any>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isRefund, setIsRefund] = useState<boolean>(false);
  const [searchList, setSearchList] = useState<any>();

  const paymentDetailsJson = {
    addon: {
      subTotal: 0,
      tax: 0,
      total: 0
    },
    transactionDetails: {
      customerTransId: "",
      transactionId: "",
      custId: ""
    },
    depositDetails: {},
    depositAmounts: {
      addonAmount: 0,
      addonTax: 0,
      dealAmount: 0,
      dealTax: 0,
      paidAmount: 0
    },
    paymentMethod: "",
    paymentType: "",
    source: "frontDesk",
    status: false,
  };

  useEffect(() => {
    if (openAddon && !isEdit && (booking || bookingData)) {
      const tempBooking = JSON.parse(JSON.stringify(booking ? booking : bookingData));
      tempBooking.items = [];
      tempBooking.items.push({
        outletId: outletDetail.id,
        outletName: outletDetail.name,
        businessId: outletDetail.businessId,
        date: date,
        paymentDetails: paymentDetailsJson,
        customerDetails: { name: customerValues.name, email: customerValues.bookingEmail, phone: customerValues.bookingPhone },
        region: outletDetail && outletDetail.region,
      });
      dispatch(setBookingData(tempBooking));
    }

    getAddonList();
  }, []);

  {/** This async function fetches addon list and updates UI */ }
  const getAddonList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      let req: any, res: any;
      let planId = !openAddon ? ([bookingData && bookingData.items && bookingData.items.length && bookingData.items[0].serviceItemId]) : [];
      let addonIds = [];
      if (bookingData && bookingData.items && bookingData.items.length && bookingData.items[0].addonItems && bookingData.items[0].addonItems.length) {
        bookingData.items[0].addonItems.forEach((item: any) => {
          addonIds.push(item.itemId);
        })
      }
      req = { planIdList: !openAddon ? planId : [], enable: true };
      if (addonIds.length) {
        req = { ...req, addonIds: addonIds }
      }
      res = await Asf.user.getDealItemAssociationList(req, outletDetail.id);
      if (openAddon || isEdit) {
        const newAddonList = updateAddonList(res.data);
        setAddonList(isEdit ? newAddonList : res.data.outletItemList);
        setTagList(res.data.outletTagsList);
        setFilteredList(isEdit ? newAddonList : res.data.outletItemList);
        setSearchList(isEdit ? newAddonList : res.data.outletItemList);
        if (isEdit && bookingData && bookingData.items && bookingData.items.length) {
          if (bookingData.items[0].addonItems && bookingData.items[0].addonItems.length) {
            // re-calculate the booking's addon amount based on latest addon list fetched (change in addon price/ plan change)
            handleUpdatedAddonPrice(bookingData.items[0].addonItems, newAddonList);
          }
        }
      } else {
        setAddonList(res.data.planItems[0].itemList);
        setTagList(res.data.planItems[0].tagsList);
        setFilteredList(res.data.planItems[0].itemList);
        setSearchList(res.data.planItems[0].itemList);
      }
      setCurrentTag('bz-All');
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  {/** This function renders tag buuton list in UI */ }
  const getTags = () => {
    let tags = [];
    if (tagList) {
      for (let i = 0; i < tagList.length; i++) {
        tags.push(
          <Button
            sx={{ mt: '4px', mx: 1 }}
            onClick={() => {
              setCurrentTag(tagList[i].tagId);
              getFilteredList(tagList[i].tagId);
            }}
            variant={tagList[i].tagId === currentTag ? 'contained' : 'outlined'}
            color="primary"
            style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
            size="medium"
            type='button'
          >
            {tagList[i].tagName}
          </ Button>
        );
      }
    }
    return tags;
  }

  {/** This function filters addon list based on the tag selected */ }
  const getFilteredList = (id) => {
    let list = [];
    if (addonList && addonList.length) {
      if (id === 'bz-All') {
        list = addonList;
      } else {
        list = addonList.filter((lst) => lst.tags[0].tagId === id);
      }
    }

    setFilteredList(list);
    setSearchList(list);
    // setAddonAmount
  };

  {/** This function calculates and returns the number of addon available in stock based on the count selected by user */ }
  const getAvailableCount = (item) => {
    let count = item.available;
    let addonItems = bookingData && bookingData.items && bookingData.items.length && bookingData.items[0].addonItems ? bookingData.items[0].addonItems : [];
    if (addonItems && addonItems.length) {
      const index = addonItems.findIndex((ind) => ind.itemId === item.itemId && ind.status !== addonStatus.cancelled);
      if (index !== -1) {
        count = count - addonItems[index].count;
      }
    }
    return count;
  };

  {/**This function checks if the booking already contains addon and returns its new dealPrice according to new deal's dealPrice*/ }
  const getAddonAmount = (item, addList) => {
    let amount = item.amount;
    let price = item.price;
    if (addList && addList.length) {
      const addon = addList.find((ind) => ind.itemId === item.itemId && ind.status !== addonStatus.cancelled);
      if (addon) {
        price = addon.price !== undefined && addon.price !== "" ? addon.price : addon.basePrice;
        amount = price * item.count;
      }
    }
    return { price, amount };
  };

  {/** This function handles the close of addon popover */ }
  const handleClose = () => {
    if (!isEdit) {
      const data = JSON.parse(JSON.stringify(bookingData));
      data.items[0].addonItems = [];
      delete data.items[0].paymentDetails.addon;
      data.items[0].paymentDetails.depositDetails.grandTotal = data.items[0].paymentDetails.totalWTax;
      data.items[0].paymentDetails.depositDetails.paidAmount = data.items[0].paymentDetails.depositDetails.amount;
      if (data.items[0].paymentDetails.depositDetails.amount === 0) {
        data.items[0].paymentDetails.status = true;
      };
      dispatch(setBookingData(data));
    }
    handleAddonPopover(false);
  }

  {/** This function returns the count of addon selected by user */ }
  const getCount = (id: string) => {
    const addons = bookingData && bookingData.items && bookingData.items[0] && bookingData.items[0].addonItems;
    const addonData = addons && addons.find((itm: any) => itm.itemId === id && itm.status !== addonStatus.cancelled);
    if (isEdit) {
      if (addonCounts && addonCounts.length) {
        let addon = addonCounts.length && addonCounts.find((itm: any) => itm.itemId === id && itm.status !== addonStatus.cancelled);
        if (addon) {
          return addon.count;
        }
      } else if (addonData) {
        return addonData.count;
      } else {
        return 0;
      }
    } else if (addonData) {
      return addonData.count;
    } else {
      return 0;
    }
  };

  {/** This function returns the amount of addon selected by user */ }
  const getAmount = (addon: any, count: number) => {
    let amt = 0;
    if (addon.price === undefined || addon.price === "") {
      amt = count * addon.basePrice;
    } else {
      amt = count * addon.price;
    }
    return amt;
  }

  const checkTimeForAddon = (item) => {
    let bookingStartTime = bookingData.items[0].start;
    let currentTime = new Date().valueOf();
    if (item.timeInAdv && bookingStartTime > currentTime) {
      let duration = moment.duration(moment(bookingStartTime).diff(moment(currentTime)));
      let hours = duration.asHours();
      console.log('hours', hours);
      if (item.timeInAdv > hours) {
        dispatch(setAddonAlertData({
          openAddonAlert: true,
          hourBefore: item.timeInAdv
        }));
        return false;
      }
    }
    dispatch(setAddonAlertData({
      openAddonAlert: false
    }));
    return true;
  }

  {/** This function handles the click of addon count button */ }
  const handleClick = (item: any, count: number) => {
    if (isEdit) {
      let updatedCount = 0;
      let tempCounts = addonCounts;
      let addonItem = bookingData && bookingData.items && bookingData.items.length && bookingData.items[0].addonItems && bookingData.items[0].addonItems.find((itm: any) => itm.itemId === item.itemId && itm.status !== addonStatus.cancelled);
      // if (!addonItem && !checkTimeForAddon(item)) {
      //   return;
      // }
      if (addonItem) {
        updatedCount = count - addonItem.count >= 0 ? count - addonItem.count : count !== 0 ? addonItem.count - count : 0; //fix 4658
      } else {
        updatedCount = count;
      }
      let counts: any = {
        itemId: item.itemId,
        oldCount: addonItem ? addonItem.count : 0,
        count: count,
        updatedCount: updatedCount
      }
      let index = tempCounts && tempCounts.findIndex((itm: any) => itm.itemId === item.itemId && itm.status !== addonStatus.cancelled);
      if (index !== -1) {
        tempCounts[index] = counts;
        setAddonCounts(tempCounts);
      } else {
        tempCounts.push(counts);
        setAddonCounts(tempCounts);
      }
      handleUpdateClick(item, count, updatedCount);
    } else {
      // if (!checkTimeForAddon(item)) {
      //   return;
      // }
      handleAddonClick(item, count);
    }
  };

  {/** This method is to handle addon count on booking update */ }
  const handleUpdateClick = (addonItem: any, count: number, updatedCount: number) => {
    const data = JSON.parse(JSON.stringify(bookingData));
    const { itemName, price, taxFlat, taxPer, description, itemId, timeFrame, basePrice } = addonItem;
    // let addonOrderList: any = newAddons ? newAddons : [];
    let addonOrderList = data && data.items && data.items.length && data.items[0].addonItems ? data.items[0].addonItems : [];
    // find index of addon item exists
    const addonItemIndex = addonOrderList && addonOrderList.findIndex((pg: any) => pg.itemId === itemId && pg.status !== addonStatus.cancelled);
    // get addon item total amount
    const getAm = () => {
      if (price !== "" && price !== undefined) {
        return count * price;
      } else {
        return count * basePrice;
      }
    }
    // update newAddons
    if (addonOrderList && addonItemIndex !== -1) {
      if (updatedCount) {
        addonOrderList[addonItemIndex] = {
          name: itemName,
          count: count,
          price: price,
          basePrice: basePrice,
          taxFlat: taxFlat,
          taxPer: taxPer,
          amount: getAm(),
          description: description,
          itemId: itemId,
          timeFrame: timeFrame,
          status: bookingStatusList.initiated,
          isRefunded: false,
          createdDate: new Date().getTime()
        }
      } else {
        addonOrderList.splice(addonItemIndex, 1);
      }
    } else {
      // addonOrderList = addonOrderList ? addonOrderList : [];
      addonOrderList.push({
        name: itemName,
        count: count,
        price: price,
        basePrice: basePrice,
        taxFlat: taxFlat,
        taxPer: taxPer,
        amount: getAm(),
        description: description,
        itemId: itemId,
        timeFrame: timeFrame,
        status: bookingStatusList.initiated,
        isRefunded: false,
        createdDate: new Date().getTime()
      })
    }
    setNewAddons(addonOrderList);

    // update addons in booking data
    if (data.addonItems) {
      data.addonItems = addonOrderList;
    } else {
      data.addonItems = [];
      data.addonItems.push(...addonOrderList);
    }
    handleUpdatedAddonPrice(addonOrderList, true);

  };

  {/** This method is to update addon price on booking update */ }
  const handleUpdatedAddonPrice = (addon: any, newAddonList?: any) => {
    const addonData = JSON.parse(JSON.stringify(addon));
    let addonSubTotal = 0, addonTotal = 0, addonTax = 0;
    addonData && addonData.forEach((item: any) => {
      if (item.status === addonStatus.cancelled) {
        return;
      }
      let subTotal = 0, totalWTax = 0, taxAmount = 0;
      let addonPrices = getAddonAmount(item, newAddonList);
      if (item.count > 0) {
        subTotal = subTotal + addonPrices.amount;
        if (item.taxPer) {
          taxAmount = Utils.getRoundedPrice((subTotal * item.taxPer) / 100, 2);
        }
        if (item.taxFlat) {
          taxAmount = taxAmount + (item.taxFlat * item.count);
        }
        totalWTax = subTotal + taxAmount;
        addonSubTotal = addonSubTotal + subTotal;
        addonTotal = Utils.getRoundedPrice((addonTotal + totalWTax), 2);
        addonTax = addonTax + taxAmount;

        // update booking data addon with new deal prices
        item.price = addonPrices.price;
        item.amount = addonPrices.amount;
        item.subTotal = subTotal;
        item.totalWTax = totalWTax;
        item.taxAmount = taxAmount;
      }
    })
    // initiate refund on addon decrease
    if (addonTotal < 0) {
      setIsRefund(true);
    } else {
      setIsRefund(false);
    }
    setAddonAmounts({
      addonSubTotal,
      addonTax,
      addonTotal
    });
    const bData = JSON.parse(JSON.stringify(bookingData));
    let paymentDetails = bData.items[0].paymentDetails;
    paymentDetails.addon = { subTotal: addonSubTotal, tax: addonTax, total: addonTotal };
    paymentDetails.depositAmounts.addonAmount = addonSubTotal;
    paymentDetails.depositAmounts.addonTax = addonTax;

    if (isEdit) {
      bData.items[0].addonItems = addonData;
      dispatch(setBookingData(bData));
    } else {
      let bookData: any = {};
      bData.addonItems = addonData;
      bookData.items = [bData];
      dispatch(setBookingData(bookData));
    }

  };

  {/** This method is to handle addon count on booking creation */ }
  const handleAddonClick = (addonItem: any, count: number) => {
    const data = JSON.parse(JSON.stringify(bookingData));
    const { itemName, price, taxFlat, taxPer, description, itemId, timeFrame, basePrice } = addonItem;
    // const orderItemIndex = booking.items.findIndex((item: any) => item.serviceItemId === serviceItemId);
    let addonOrderList: any = [];
    if (isEdit && data.addonItems) {
      addonOrderList = data.addonItems;
    } else if (data.items[0].addonItems) {
      addonOrderList = data.items[0].addonItems;
    }
    const addonItemIndex = addonOrderList && addonOrderList.findIndex((pg: any) => pg.itemId === itemId && pg.status !== addonStatus.cancelled);

    const getAm = () => {
      if (price !== undefined && price !== "") {
        return count * price;
      } else {
        return count * basePrice;
      }
    }
    if (addonOrderList && addonItemIndex !== -1) {
      if (count) {
        addonOrderList[addonItemIndex] = {
          name: itemName,
          count: count,
          price: price,
          basePrice: basePrice,
          taxFlat: taxFlat,
          taxPer: taxPer,
          amount: getAm(),
          description: description,
          itemId: itemId,
          timeFrame: timeFrame,
          status: bookingStatusList.initiated,
          isRefunded: false,
          createdDate: new Date().getTime()
        }
      } else {
        addonOrderList.splice(addonItemIndex, 1);
      }

    } else {
      addonOrderList = addonOrderList ? addonOrderList : [];
      addonOrderList.push({
        name: itemName,
        count: count,
        price: price,
        basePrice: basePrice,
        taxFlat: taxFlat,
        taxPer: taxPer,
        amount: getAm(),
        description: description,
        itemId: itemId,
        timeFrame: timeFrame,
        status: bookingStatusList.initiated,
        isRefunded: false,
        createdDate: new Date().getTime()
      })
    }
    if (isEdit) {
      data.addonItems = addonOrderList;
    } else {
      data.items[0].addonItems = addonOrderList;
    }

    updateAddOnPrice(data);
  };

  {/** This method is to update addon price on booking creation */ }
  const updateAddOnPrice = (bData: any) => {
    const orderData = JSON.parse(JSON.stringify(bData));
    let addonSubTotal = 0, addonTotal = 0, addonTax = 0;
    let orderItem = isEdit ? orderData : orderData.items[0];
    orderItem.addonItems && orderItem.addonItems.forEach((item: any) => {
      if (item.status === addonStatus.cancelled) {
        return;
      }
      let subTotal = 0, totalWTax = 0, taxAmount = 0;
      // if (data.slot && item.timeFrame === 'PER') {
      //   subTotal = subTotal + (item.amount * data.slot);
      // } else {
      subTotal = subTotal + item.amount;
      // }
      if (item.taxPer) {
        taxAmount = Utils.getRoundedPrice((subTotal * item.taxPer) / 100, 2);
      }
      if (item.taxFlat) {
        taxAmount = taxAmount + (item.taxFlat * item.count);
      }
      totalWTax = subTotal + taxAmount;
      item.subTotal = subTotal;
      item.totalWTax = totalWTax;
      item.taxAmount = taxAmount;
      addonSubTotal = addonSubTotal + subTotal;
      addonTotal = Utils.getRoundedPrice((addonTotal + totalWTax), 2);
      addonTax = addonTax + taxAmount;
    })
    setAddonAmounts({
      addonSubTotal,
      addonTax,
      addonTotal
    });
    let paymentDetails = isEdit ? orderData.paymentDetails : orderData.items[0].paymentDetails;

    paymentDetails.addon = { subTotal: addonSubTotal, tax: addonTax, total: addonTotal };
    paymentDetails.depositAmounts.addonAmount = addonSubTotal;
    paymentDetails.depositAmounts.addonTax = addonTax;

    // new changes, service fee
    // paymentDetails.depositDetails.grandTotal = Utils.getRoundedPrice((paymentDetails.totalWTax + addonTotal), 2);
    // paymentDetails.depositDetails.paidAmount = Utils.getRoundedPrice((paymentDetails.depositDetails.amount + addonTotal), 2);
    // paymentDetails.status = false;
    if (!isEdit) {
      dispatch(setBookingItem(orderData.items[0]));
    }
    dispatch(setBookingData(orderData));
  };

  {/** This function checks if the booking contains any addon */ }
  const checkExistingAddon = (pay) => {
    if (pay.addon && pay.addon.total && pay.addon.total > 0) {
      return true;
    }
    return false;
  };

  {/** This method is to handle addon update on booking update */ }
  const handleAddonUpdate = async () => {
    // update addons in booking data
    const orderData = JSON.parse(JSON.stringify(bookingData));
    let paymentDetails = orderData && orderData.items && orderData.items.length && orderData.items[0].paymentDetails;
    if (checkExistingAddon(paymentDetails)) {
      paymentDetails.addon = { subTotal: paymentDetails.addon.subTotal + addonAmounts.addonSubTotal, tax: paymentDetails.addon.tax + addonAmounts.addonTax, total: paymentDetails.addon.total + addonAmounts.addonTotal };
    } else {
      paymentDetails.addon = { subTotal: addonAmounts.addonSubTotal, tax: addonAmounts.addonTax, total: addonAmounts.addonTotal };
    }
    console.log("strigify addons=", JSON.stringify(newAddons));
    paymentDetails.depositAmounts.addonAmount = paymentDetails.addon.subTotal;
    paymentDetails.depositAmounts.addonTax = paymentDetails.addon.tax;
    paymentDetails.depositAmounts.balance = addonAmounts.addonTotal;
    // call service fee to get updated balance
    const feePayload = Utils.getFeeCalData(orderData);
    feePayload.items[0].addon = getAddonListWithUpdatedCount(orderData);
    feePayload.items[0].isExtraGuest = false;
    feePayload.items[0].updateAddon = true;
    try {
      const response = await Asf.user.getServiceFeeDetail(feePayload);
      orderData.paymentDetails.depositAmounts = response.serviceFeeDetails[0].depositAmounts;
      orderData.paymentDetails.processingFeeDetails = response.serviceFeeDetails[0].processingFeeDetails;
    } catch (e) {
      console.log('Errors', e);
    }
    orderData.paymentDetails.isAddonUpdate = true;
    dispatch(setBookingData(orderData));
    console.log('orderData', orderData, addonAmounts.addonTotal, addonAmounts.addonSubTotal, addonAmounts.addonTax);
    handleUpdateReservation(orderData);
  };

  {/** This function returns the addon list with updated count */ }
  const getAddonListWithUpdatedCount = (booking: any) => {
    let updatedAddons: any = [];
    //updated addon with updated count
    newAddons && newAddons.forEach((add) => {
      const addon = addonCounts && addonCounts.find((itm: any) => add.itemId === itm.itemId && itm.status !== addonStatus.cancelled);
      if (addon) {
        updatedAddons.push({ ...add, count: addon.count, amount: getAmount(add, addon.count) })
      }
    });
    //existing addon with existing count
    bookingData && bookingData.items && bookingData.items.length && bookingData.items[0].addonItems && bookingData.items[0].addonItems.length && bookingData.items[0].addonItems.forEach((add) => {
      const addonIndex = addonCounts && addonCounts.findIndex((itm: any) => add.itemId === itm.itemId && itm.status !== addonStatus.cancelled);
      if (addonIndex === -1) {
        updatedAddons.push(add);
      }
    });

    return updatedAddons;
  };

  {/** This function handles the search of addon */ }
  const handleSearch = (event) => {
    const { target: { value } } = event;
    const result = value && filteredList.filter((addon: any) => (addon.itemName).toLowerCase().includes(value.toLowerCase()));
    if (result) {
      setSearchList(result);
    } else if (!value) {
      setSearchList(filteredList);
    }
  };

  // not used
  const handleUpdateRequest = (booking: any) => {
    // check addon update
    let updatedJson: any = {};
    let addonUpdate: boolean = false;
    if (newAddons && newAddons.length) {
      updatedJson.paymentDetails = bookingData && bookingData.items && bookingData.items.length && bookingData.items[0].paymentDetails;
      // update booking status
      if (isRefund) {
        updatedJson.status = bookingStatusList.success;
        updatedJson.backgroundColor = bookingStatusColor.success;
      } else {
        updatedJson.status = bookingStatusList.initiated;
        updatedJson.backgroundColor = bookingStatusColor.initiated;
      }

      updatedJson.addonItems = getAddonListWithUpdatedCount(booking);
      addonUpdate = true;
    }
    // handle request
    let req = { ...booking, resourceFlag: false, customerUpdate: false, addonUpdate: addonUpdate, newResourceIds: [], update: updatedJson };

    return req;
  };

  // not used
  const handleUpdateReservation = async (booking?: any) => {
    setIsSubmitting(true);
    try {
      let request = handleUpdateRequest(booking);
      let response = await Asf.user.editBooking(request);
      console.log(response);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      // refund if balance is negative
      if (isRefund) {
        handleAddonPayment('booking');
      } else {
        handleAddonPayment('payment');
      }
      getReservationDetails(booking);
    } catch (error) {
      console.log('Errors', error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    }
    setIsSubmitting(false);
  };

  {/** This method is to update outlet's addon list with plan's deal price */ }
  const updateAddonList = (data: any) => {
    const outletAddonList = data.outletItemList;
    const planAddonList = data.planItems && data.planItems.length && data.planItems[0].itemList;
    if (outletAddonList && outletAddonList.length && planAddonList && planAddonList.length) {
      outletAddonList.forEach((addon: any) => {
        const dealAddon = planAddonList.find((ad: any) => ad.itemId === addon.itemId);
        if (dealAddon && dealAddon.price !== undefined && dealAddon.price !== "") {
          addon.price = dealAddon.price;
        }
        // if (dealAddon && dealAddon.timeInAdv) {
        //   addon.timeInAdv = dealAddon.timeInAdv;
        // }
      })
    }
    return outletAddonList;
  };

  return (
    <>
      <Box>
        <Grid
          container
          md={12}
        >
          <Grid
            item
            md={9}
            sm={9}
          >
            <Typography
              variant="h6"
              color="textPrimary"
              sx={{ ml: 2, mt: 1 }}
            >
              Add-Ons
            </Typography>
          </Grid>
          {!openAddon ?
            <Grid
              item
              md={3}
              sm={3}
            >
              <Button
                variant="text"
                size="large"
                sx={{ float: 'right' }}
                onClick={handleClose}
              >
                SKIP
              </Button>
            </Grid>
            : null}
        </Grid>
        <Divider variant="middle" sx={{ mb: 2 }} />
        <Box sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap' }}>
          {getTags()}
        </Box>
        <Box width="100% ">
          {isLoading ? <Skeleton variant="rectangular" width='90%' height={300} sx={{ mx: 2, mt: 2 }} />
            :
            <>
              <Box
                sx={{
                  m: 1,
                  maxWidth: '80%',
                }}
              >
                <TextField
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    )
                  }}
                  onChange={(event: any) => { handleSearch(event) }}
                  placeholder="Search Addons"
                  // value={query}
                  variant="outlined"
                />
              </Box>
              <Box sx={{ overflow: 'auto', height: openAddon ? '390px' : isEdit ? '415px' : '385px' }}>
                {filteredList && filteredList.length && searchList && searchList.length ?
                  <>
                    {searchList.map((item, i) => (
                      <Box sx={{ mt: 3 }} >
                        <Grid
                          container
                          md={12}
                          sm={12}
                          spacing={1}
                          sx={{ m: 0, alignItems: 'center' }} // Align items vertically center
                        >
                          {/* Image */}
                          <Grid item md={4} sm={3} sx={{ width: '100px' }}>
                            <Avatar
                              variant="square"
                              sx={{
                                width: '96px',
                                height: '124px',
                                backgroundColor: 'white',
                                borderRadius: '7px'
                              }}
                            >
                              <img
                                style={{ width: '96px', height: '124px' }}
                                src={item.imageUrl}
                                alt="Addon"
                              />
                            </Avatar>
                          </Grid>

                          {/* Details */}
                          <Grid item md={4} sm={6}>
                            <Typography color="textPrimary">{item.itemName}</Typography>
                            <Typography color="textPrimary" sx={{ fontWeight: '600' }}>
                              $ {item.price !== undefined && item.price !== "" ? Utils.formatPrice(item.price) : Utils.formatPrice(item.basePrice)}
                            </Typography>

                            {!showMore.includes(i) && (
                              <Typography
                                sx={{ mt: '4px', cursor: 'pointer' }}
                                color="primary"
                                onClick={() => {
                                  let show = [...showMore, i];
                                  setShowMore(show);
                                }}
                                variant="body2"
                              >
                                Description
                              </Typography>
                            )}

                            {showMore.includes(i) && (
                              <>
                                <Typography sx={{ mt: '4px' }} color="textPrimary" variant="body2">
                                  {item.description}
                                </Typography>
                                <Typography
                                  sx={{ mt: '4px', cursor: 'pointer' }}
                                  color="primary"
                                  onClick={() => {
                                    let show = showMore.filter((ind) => ind !== i);
                                    setShowMore(show);
                                  }}
                                  variant="body2"
                                >
                                  Show Less
                                </Typography>
                              </>
                            )}
                          </Grid>

                          {/* Counter + Availability */}
                          <Grid item md={4} sm={3}>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-end', // Right align but keep consistent
                                justifyContent: 'center',
                                height: '100%' // Make sure it matches other cells
                              }}
                            >
                              <Counter
                                addon={true}
                                handleClick={(count) => handleClick(item, count)}
                                item={item}
                                counterCount={getCount(item.itemId)}
                              />
                              <Typography sx={{ mt: '8px' }} color="textSecondary" variant="body2">
                                Available - {getAvailableCount(item)}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>

                      </Box>
                    ))}
                  </>
                  : <Typography sx={{ mt: 2, textAlign: 'center' }} color="textSecondary" variant="h6">No Addon Items</Typography>}
              </Box>
            </>}
        </Box>
      </Box>
      <Divider variant="middle" sx={{ mb: 1 }} />
      <Grid
        container
        md={12}
      >
        <Grid item md={8} sm={10} sx={{ ml: 2 }}>
          <Typography color="textPrimary" variant="body1" >Sub-Total</Typography>
        </Grid>
        <Grid item md sm>
          <Typography color="textPrimary" variant="body1" sx={{ fontWeight: 600, float: 'right', mr: 4 }}>$ {addonAmounts ? Utils.formatPrice(addonAmounts.addonSubTotal) : '0.00'}</Typography>
        </Grid>
        <Grid item md={8} sm={10} sx={{ ml: 2 }}>
          <Typography color="textPrimary" variant="body1" >Tax</Typography>
        </Grid>
        <Grid item md sm>
          <Typography color="textPrimary" variant="body1" sx={{ fontWeight: 600, float: 'right', mr: 4 }}>$ {addonAmounts ? Utils.formatPrice(addonAmounts.addonTax) : '0.00'}</Typography>
        </Grid>
        <Grid item md={8} sm={7} sx={{ ml: 2 }}>
          <Typography color="textPrimary" variant="h6" >Total</Typography>
        </Grid>
        <Grid item md sm>
          <Typography color="textPrimary" variant="h6" sx={{ fontWeight: 600, float: 'right', mr: 4 }}>$ {addonAmounts ? Utils.formatPrice(addonAmounts.addonTotal) : '0.00'}</Typography>
        </Grid>
      </Grid>
      {openAddon ?
        <Grid
          textAlign="center"
          sx={{ mt: 2 }}
          md={12}
        >
          <LoadingButton
            color="primary"
            // disabled={checkProceedBtn()}
            size='large'
            style={{ width: '95%' }}
            type="button"
            variant="contained"
            onClick={isEdit ? handleAddonUpdate : handleProceedClick}
            pending={isFormSubmitted === 'create' || isSubmitting}
          >
            {isRefund ? "Make Refund" : `Proceed to Pay $${Utils.formatPrice(addonAmounts && addonAmounts.addonSubTotal ? (addonAmounts.addonSubTotal) : '0.00')}`}
          </LoadingButton>
        </Grid>
        : null}
    </>
  );
};

export default AddonPopover;
