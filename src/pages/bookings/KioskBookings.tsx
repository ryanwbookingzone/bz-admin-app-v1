import { Box, Container, Table, TableCell, TableHead, TableRow, TableBody, InputAdornment, TextField, IconButton, TablePagination, Skeleton, Button, Grid, Typography, Divider, CircularProgress } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent, FC } from 'react';
import { useParams } from 'react-router-dom';
import moment from 'moment';
import { Helmet } from 'react-helmet-async';
import { Spinner } from 'src/components/common';
import useSettings from 'src/hooks/useSettings';
import { Asf } from 'src/services';
import BookingsDialog from 'src/components/common/BookingsDialog';
import SearchIcon from '../../icons/Search';
import ArrowRightIcon from '../../icons/ArrowRight';
import BookingDetail from './BookingDetail';
import { DesktopDatePicker } from '@material-ui/lab';
import { CSVLink } from "react-csv";
import InfoIcon from '@material-ui/icons/Info';
import { useSnackbar } from 'notistack';
import { Utils } from 'src/services/Utils';
import { amountKeys, amountType, bookingStatusList, defaultRegion } from 'src/constants';
import { bookingFilters, bookingFilterType } from 'src/utils/SelectOptions';
import { getStatus } from 'src/utils/getSatus';
import PrintIcon from '@material-ui/icons/LocalPrintshopOutlined';
import { StarWebBuilderLayout, checkPrinterConfig } from 'src/utils/printUtils';
import { setBookingDetail } from '../../slices/calendar';
import { useDispatch, useSelector } from '../../store';
import { getTotalGameCardAmount, getTotalGameCardCount } from 'src/components/dashboard/calendar/PayUtils';


interface KioskBookingsProps {
  outletId: string;
  detail: any;
  businessId: any
}

const applyPagination = (
  order: any[],
  page: number,
  limit: number
): any[] => order
  .slice(page * limit, page * limit + limit);

const KioskBookings: FC<KioskBookingsProps> = (props) => {
  const { outletId, detail, businessId } = props;
  const { settings } = useSettings();
  const params: any = useParams();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const outletRegion = sessionStorage.getItem('region');
  const { bookingDetail } = useSelector((state) => state.calendar);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [bookingList, setBookingList] = useState<any[]>([]);
  const [exportList, setExportList] = useState<any[]>([]);
  const [transactionList, setTransactionList] = useState<any[]>([]);
  const [exportTransactionList, setExportTransactionList] = useState<any[]>([]);
  const [limit, setLimit] = useState<number>(5);
  const [searchResults, setSearchResults] = useState([]);
  const [page, setPage] = useState<number>(0);
  const [bookings, setBookings] = useState<any>();
  const [filterText, setFilterText] = useState<string>('');
  const [dateText, setDateText] = useState<string>('');
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>();
  const [date, setDate] = useState(new Date());
  const [isLimitExceed, setIsLimitExceed] = useState(false);
  const [isLoadingSeletcedDayBookings, setIsLoadingSeletcedDayBookings] = useState(false);
  const filter = filterText;
  const finalHeader = ["bookingStatus", "addonStatus", "bookingId", "name", "phone", "email", "outletName", "date", "start", "createdDate", "serviceCategory", "planName", "quantity", "customer", "addons", "gamecards", "gamecardprice", "timeFrame", "gamecardtype", "gamecardvalue", "item Sub Total", "item Tax", "order Tax", "total Fee", "tip Total", "order Total", "paid Amount", "balance", "transactionId", "payment Method", "payment Type", "payment Source", "giftcard", "giftcardamount", "promocode", "promodiscount", "payment Status", "outletId", "businessId", "serviceId"];
  const transactionsHeader = ['bookingId', "date", "paymentAmount", , "transactionId", "source", "paymentMethod", "ReceiptNo", "paymentType", "paymentStatus"]

  const headerColumns = [
    { key: "transactionId", value: "paymentDetails.transactionDetails.transactionId" },
    { key: "paid Amount", value: "paymentDetails.depositAmounts.paidAmount" },
    { key: "balance", value: "paymentDetails.depositAmounts.balance" },
    { key: "payment Method", value: "paymentDetails.paymentMethod" },
    { key: "payment Type", value: "paymentDetails.paymentType" },
    { key: "payment Source", value: "paymentDetails.source" },
    { key: "payment Status", value: "paymentDetails.status" },
    { key: "item Sub Total", value: "paymentDetails.depositAmounts.itemTotal" },
    { key: "item Tax", value: "paymentDetails.depositAmounts.itemTax" },
    { key: "order Tax", value: "paymentDetails.depositAmounts.orderTax" },
    { key: "total Fee", value: "paymentDetails.depositAmounts.serviceFee" },
    { key: "tip Total", value: "paymentDetails.depositAmounts.tipTotal" },
    { key: "order Total", value: "paymentDetails.depositAmounts.grandTotalWAddon" },
  ];

  const tableList = [
    { label: 'Booking Id', value: 'Booking Id' },
    { label: 'Customer', value: 'Customer' },
    { label: 'Booking Created', value: 'Booking Created' },
    { label: 'Event Time', value: 'Event Time' },
    { label: 'Paid Amount', value: 'Paid Amount' },
    { label: 'Refund Applicable', value: 'Refund Applicable' },
    { label: 'Refundable Amount', value: 'Refundable Amount' },
    { label: 'Status', value: 'Status' },
    { label: 'Action', value: 'Action' }
  ];

  const handleBookingsClick = (item: any) => {
    setOpenUploadDialog(true);
    setBookings(item);
    setSelectedBooking(item);
  };

  /**
  * Fetches all bookings for a specific month using pagination with improved error handling
  */
  const fetchBookings = async (outletId, yearMonth, limit = 100) => {
    let allBookings = [];
    let lastEvaluatedKey = null;
    let hasMoreData = true;

    try {
      // Continue fetching until all pages are retrieved
      while (hasMoreData) {
        try {
          // Prepare request params
          const params = {
            isCalendar: true,
            yearMonth: yearMonth,
            limit: limit,
            region: outletRegion,
            wristbandBooking: true,
            ...(lastEvaluatedKey && { lastEvaluatedKey })
          };

          // Make API call
          const response = await Asf.user.paginatedBookingList(params, outletId);

          // Add bookings to our collection
          if (response?.data?.bookings && response.data.bookings.length > 0) {
            allBookings = [...allBookings, ...response.data.bookings];
          }

          // Check if there are more pages
          if (response?.data?.lastEvaluatedKey) {
            lastEvaluatedKey = response.data.lastEvaluatedKey;
          } else {
            // No more data to fetch
            hasMoreData = false;
          }
        } catch (error) {
          console.error(`Error fetching bookings for ${yearMonth}:`, error);
          hasMoreData = false; // Stop on error
        }
      }

      return {
        status: 200,
        bookings: allBookings
      };
    } catch (error) {
      console.error(`Error in fetchAllBookingsForMonth for ${yearMonth}:`, error);
      return [];
    }
  };
  //   setIsLoading(true);
  //   let transactionRes;
  //   try {
  //     const tempDate = moment(date).format('YYYY-MM-DD');
  //     let transactionDate = moment(date).format('YYYYMMDD');
  //     const response = await Asf.user.getBookingList(params.outletId, tempDate, filterText, true);
  //     if (response && response.bookings) {
  //       setBookingList(response.bookings);
  //       setIsLimitExceed(false);
  //       let filteredList = [];
  //       let transactionFilteredList = [];
  //       if (dateText === 'created') {
  //         filteredList = response.bookings.filter((bl) => moment(bl.createdDate).format('YYYY/MM/DD') === moment(date).format('YYYY/MM/DD'))
  //       } else if (dateText === 'booking') {
  //         filteredList = response.bookings.filter((bl) => {
  //           return moment(bl.date).format('YYYY/MM/DD') === moment(date).format('YYYY/MM/DD')
  //         })
  //       } else {
  //         filteredList = response.bookings;
  //         transactionFilteredList = [];
  //       }
  //       setBookingList(filteredList);
  //       setSearchResults(applyPagination(filteredList, page, limit));
  //       setExportList(response.bookings);
  //       // fetch transactions
  //       transactionRes = await Asf.user.getBookingTransactionsList(params.outletId, transactionDate);
  //       if (filteredList && filteredList.length && transactionRes) {
  //         filteredList.forEach((val, i) => {
  //           transactionRes.find((tList, j) => {
  //             if (tList.bookingId === val.bookingId) {
  //               tList.source = val.paymentDetails.source
  //               tList.transactionId = val.paymentDetails.transactionDetails.transactionId
  //               transactionFilteredList.push(tList)
  //             }
  //           })
  //         })
  //       }
  //       setTransactionList(transactionFilteredList);
  //     }
  //   } catch (error) {
  //     console.log('Error', error);
  //     if (error.status === 404 && (!error.bookings || (error.bookings && !error.bookings.length))) {
  //       setBookingList([]);
  //       setSearchResults([]);
  //       setExportList([]);
  //       setTransactionList([]);
  //     } else {
  //       getBookingListDayWise(outletId, moment(date).format('YYYY-MM-DD'));
  //     }
  //   }
  //   setIsLoading(false);
  // };

  const handleBookingList = async () => {
    try {
      // Set loading state to true at the beginning
      setIsLoading(true);

      let response;
      const yearMonth = moment(date).format('YYYYMM');
      response = await fetchBookings(outletId, yearMonth);
      setBookingList(response.bookings);
      setSearchResults(applyPagination(response.bookings, page, limit));
    } catch (error) {
      console.log('Errors', error);
    } finally {
      // Set loading state to false when done, whether successful or not
      setIsLoading(false);
    }
  };

  const getBookingListDayWise = async (outletId: string, bookingDate: string): Promise<void> => {
    setIsLoadingSeletcedDayBookings(true);
    try {
      const req = {
        date: bookingDate,
        state: '',
        sort: '',
        source: 'outlet bookings tab'
      }
      const response = await Asf.user.getBookings(outletId, req);
      if (response && response.status && (response.status === 200 || response.status === 201)) {
        setIsLimitExceed(true);
        const filteredBookings = getFilteredBookings(response.bookings);
        let transactionFilteredList = [];
        // fetch transactions
        let transactionDate = moment(date).format('YYYYMMDD');
        const transactionRes = await Asf.user.getBookingTransactionsList(params.outletId, transactionDate);
        if (dateText != 'created' && dateText != 'booking') {
          if (filteredBookings && filteredBookings.length && transactionRes) {
            filteredBookings.forEach((val, i) => {
              transactionRes.find((tList, j) => {
                if (tList.bookingId === val.bookingId) {
                  tList.source = val.paymentDetails.source
                  tList.transactionId = val.paymentDetails.transactionDetails.transactionId
                  transactionFilteredList.push(tList)
                }
              })
            })
          }
        } else {
          transactionFilteredList = [];
        }
        setTransactionList(transactionFilteredList);
      }
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoadingSeletcedDayBookings(false);
  };

  const getFilteredBookings = (list: any) => {
    let filteredList = [];
    if (dateText === 'created') {
      filteredList = list.filter((bl) => moment(bl.createdDate).format('YYYY/MM/DD') === moment(date).format('YYYY/MM/DD'))
    } else if (dateText === 'booking') {
      filteredList = list.filter((bl) => {
        return moment(bl.date).format('YYYY/MM/DD') === moment(date).format('YYYY/MM/DD')
      })
    } else {
      filteredList = list;
    }
    setBookingList(filteredList);
    setSearchResults(applyPagination(filteredList, page, limit));
    setExportList(list);
    return filteredList;
  }

  const handleSearch = (value) => {
    value = value.toLowerCase();
    if (value !== '') {
      // const result = bookingList.filter((booking) => (booking.bookingId && booking.bookingId.toLowerCase().includes(value)) || (booking.waitId && booking.waitId.toLowerCase().includes(value)) || (booking.customerDetails && (booking.customerDetails.name.toLowerCase().includes(value)) || (booking.customerDetails.phone === value) || (booking.customerDetails.email === value)));
      const result = bookingList.filter((booking) => {
        if (booking.bookingId && booking.bookingId.toLowerCase().includes(value)) {
          return booking;
        } else if (booking.waitId && booking.waitId.toLowerCase().includes(value)) {
          return booking;
        } else if (booking.customerDetails) {
          if (booking.customerDetails.name.toLowerCase().includes(value)) {
            return booking;
          } else if (String(booking.customerDetails.phone).includes(value)) {
            return booking;
          } else if (booking.customerDetails.email.toLowerCase().includes(value)) {
            return booking;
          }
        }
      })
      if (result) {
        setSearchResults(result);
      }
    }
  };

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
    setSearchResults(applyPagination(bookingList, newPage, limit));
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
    // setSearchResults(applyPagination(bookingList, newPage, limit));
  };

  const handleFilter = (value) => {
    setFilterText(value);
    // const filter = filterText;
    console.log(value, filterText);
    console.log(filterText);
  };

  const handleDateFilter = (value) => {
    setDateText(value);
  }

  useEffect(() => {
    handleBookingList();
    console.log(setFilterText);
  }, [limit, filterText, page, date, dateText]);

  useEffect(() => {
    console.log('params', params);
  }, [searchResults]);

  const handleCalendarDate = (date) => {
    setDate(date);
  };

  const getFilteredList = (order: any) => {
    const newList = [];
    const slot = order.slot ? order.slot : 1;
    if (order.guests && order.guests.length) {
      order.guests.forEach((guest, i) => {
        let temp = JSON.parse(JSON.stringify(order));
        let taxRate = typeof guest.tax !== 'undefined' ? guest.tax : 0;
        temp.customer = guest.name;
        temp.paymentDetails.depositAmounts.itemTotal = guest.amount;
        // temp.paymentDetails.depositAmounts.itemTax = (guest.amount * guest.tax * slot) / 100;
        temp.paymentDetails.depositAmounts.itemTax = (guest.amount * taxRate * slot) / 100;
        temp.quantity = guest.count;
        newList.push(temp);
      })
    }
    if (order.addonItems && order.addonItems.length) {
      order.addonItems.forEach((addon, i) => {
        let temp = JSON.parse(JSON.stringify(order));
        temp.addons = addon.name;
        temp.paymentDetails.depositAmounts.itemTotal = addon.amount;
        temp.paymentDetails.depositAmounts.itemTax = addon.taxAmount;
        temp.quantity = addon.count;
        temp.addonStatus = addon.status;
        newList.push(temp);
      })
    }
    if ((order.gameCardStatus || order.kioskQrCode) && order.guests.length) {
      order.guests.forEach((gamecard, i) => {
        if (gamecard.gameCardIncluded && gamecard.gameCardIncluded.length) {
          gamecard.gameCardIncluded.forEach((gameC, i) => {
            if (newList.findIndex((gc) => (gc.gamecardId === gameC.id)) === -1) {
              let temp = JSON.parse(JSON.stringify(order));
              temp.gamecards = gameC.name;
              temp.quantity = getTotalGameCardCount(order, gameC.id);
              temp.paymentDetails.depositAmounts.itemTax = gameC.tax;
              temp.paymentDetails.depositAmounts.itemTotal = getTotalGameCardAmount(order, gameC.id);
              temp.gamecardprice = gameC.price
              temp.timeFrame = gameC.timeFrame === 'ALL' ? 'All Day' : (gameC.timeFrame === 'PER' ? 'Per Hour/Event' : `${gameC.timeFrame} (mins)`)
              temp.gamecardtype = (gameC.valueType === 1 || gameC.valueType === '1') ? 'points' : (gameC.valueType === 2 || gameC.valueType === '2') ? 'dollar' : '';
              temp.gamecardvalue = gameC.value;
              temp.customer = "gamecard"
              temp.gamecardId = gameC.id;
              newList.push(temp)
            } else {
              console.log('already exist')
            }
          })
        }
      })
    }
    return newList;
  }

  const handleExport = (done: any) => {
    console.log('handle', date, dateText);
    let filteredList = [];
    const bList = JSON.parse(JSON.stringify(bookingList));
    if (dateText === 'created') {
      filteredList = bList.filter((bl) => moment(bl.createdDate).format('YYYY/MM/DD') === moment(date).format('YYYY/MM/DD'))
    } else if (dateText === 'booking') {
      filteredList = bList.filter((bl) => {
        return moment(bl.date).format('YYYY/MM/DD') === moment(date).format('YYYY/MM/DD')
      })
    } else {
      filteredList = bList;
    }
    let newFilteredList = [];
    filteredList.forEach((fl, idx) => {
      console.log('fl', fl)
      fl.date = moment(fl.date).format('MM/DD/YYYY');
      fl.start = moment(fl.start).format('hh:mm a');
      fl.createdDate = moment(fl.createdDate).format('MM/DD/YYYY');
      fl.serviceId = fl.serviceId === 'BOWLING' ? "ENTERTAINMENT" : fl.serviceId;
      fl.bookingStatus = fl.status;
      if (fl.paymentDetails) {
        if (fl.paymentDetails.depositAmounts) {
          fl.paymentDetails.depositAmounts.orderTax = fl.paymentDetails.depositAmounts.dealTax + fl.paymentDetails.depositAmounts.addonTax;
          if (fl.paymentDetails.depositAmounts.tipTotal) {
            fl.paymentDetails.depositAmounts.grandTotalWAddon = fl.paymentDetails.depositAmounts.grandTotalWTip;
          }
        } else {
          fl.paymentDetails.depositAmounts = {};
          fl.paymentDetails.depositAmounts.orderTax = fl.paymentDetails.tax;
        }

        let feeAmount: number = 0;
        fl.paymentDetails.processingFeeDetails && fl.paymentDetails.processingFeeDetails.details && fl.paymentDetails.processingFeeDetails.details.map((fee) => {
          feeAmount = feeAmount + fee.feeWTax;
        });
        fl.paymentDetails.depositAmounts.serviceFee = feeAmount;
        fl.serviceCategory = fl.serviceItemType === "GIFT_CARD" ? "GIFT_CARD" : (fl.serviceCategory ? fl.serviceCategory : 'Addon');
        if (fl.paymentDetails && fl.paymentDetails.giftCardDetails && fl.paymentDetails.giftCardDetails.length) {
          for (let i = 0; i < fl.paymentDetails.giftCardDetails.length; i++) {
            fl.giftcard = fl.paymentDetails.giftCardDetails[i].giftCardCode;
            fl.giftcardamount = fl.paymentDetails.giftCardDetails[i].redeemedAmount;
          }
        }
        if (fl.paymentDetails && fl.paymentDetails.depositAmounts && fl.paymentDetails.depositAmounts.promoDetails) {
          fl.promocode = fl.paymentDetails.depositAmounts.promoDetails.appliedCode;
          fl.promodiscount = fl.paymentDetails.depositAmounts.maxDiscountApplied;
        }
        if (fl.giftCardCodes && fl.giftCardCodes.length) {
          fl.planName = fl.giftCardName;
          fl.paymentDetails.depositAmounts.itemTotal = fl.paymentDetails.depositAmounts.grandTotal;
          fl.paymentDetails.depositAmounts.itemTax = fl.paymentDetails.depositAmounts.tax;
          fl.customer = 'giftcard'
          // for (let i = 0; i < fl.gifts.length; i++) {
          //   console.log('count',fl.gifts[i].count)
          //   // fl.quantity = fl.gifts[i].count;
          //   fl.quantity += fl.gifts[i].count;
          // }

          let tempQuantity = 0;

          fl.gifts.forEach(gift => {
            tempQuantity = ((gift.count === undefined) ? 0 : gift.count) + tempQuantity;
            console.log('tempQuantity', tempQuantity)
          });
          fl.quantity = tempQuantity;

        }

        let newArr = [];
        newArr.push(fl);
        const list = fl.serviceItemType === "GIFT_CARD" ? newArr : getFilteredList(fl);
        console.log('list', list);
        newFilteredList.push(...list);
      }

    })
    setExportList(newFilteredList);
  };

  const filterColumns = data => {
    // Get column names
    let headers = [];
    if (data && data.length) {

      finalHeader.forEach((col, idx) => {
        const index = headerColumns.findIndex((hc) => hc.key === col);
        if (col === 'name' || col === 'phone' || col === 'email') {
          headers.push({ label: Utils.camelCase(col), key: `customerDetails.${col}` });
        } else if (index !== -1) {
          headers.push({ label: Utils.camelCase(col), key: headerColumns[index].value });
        } else if (col === 'date') {
          headers.push({ label: Utils.camelCase('BookingDate'), key: col });
        } else if (col === 'start') {
          headers.push({ label: Utils.camelCase('eventStart'), key: col });
        } else {
          headers.push({ label: Utils.camelCase(col), key: col });
        }
      })
    }

    return headers;
  };


  const filterTransactionColumns = (data) => {
    let headers = [];
    if (data && data.length) {
      transactionsHeader.forEach((col, index) => {
        headers.push({ label: Utils.camelCase(col), key: col });
      })
    }
    return headers;
  }
  const getTransactionFilteredList = (transactions) => {
    const newList = [];
    if (transactions) {
      if (transactions) {
        let temp = JSON.parse(JSON.stringify(transactions));
        // temp.transactionId = transactions.transactionId
        temp.source = transactions.source;
        transactions.transactionDetails.forEach((tData) => {
          temp = JSON.parse(JSON.stringify(transactions));
          temp.paymentAmount = tData.amount;
          temp.paymentType = tData.transactionType;
          temp.transactionId = tData.type === "cash" || tData.type === "other" ? "" : tData.transactionId;
          temp.paymentStatus = tData.status;
          temp.paymentMethod = tData.type;
          temp.receiptNo = (tData.type === "cash" || tData.type === "other") && tData.receiptNo ? tData.receiptNo : "";
          temp.date = moment(tData.createdDate).format("MM/DD/YYYY")
          newList.push(temp);
        })
      }
    }
    return newList;
  }

  const handleTransactionExport = (done: any) => {
    let transactionL = [];
    const tList = JSON.parse(JSON.stringify(transactionList));
    tList.forEach((tl) => {
      const data = getTransactionFilteredList(tl);
      // console.log('data',data);
      transactionL.push(...data);
    })
    setExportTransactionList(transactionL);
  }
  // console.log('exportTransactionList',exportTransactionList);

  const getRefundApplicable = (booking) => {
    let symbol = '$';
    let amount = 0;
    if (booking && booking.paymentDetails.depositDetails.updatedRefundSymbol && booking.paymentDetails.depositDetails.updatedRefundAmount) {
      symbol = booking.paymentDetails.depositDetails.updatedRefundSymbol;
      amount = booking.paymentDetails.depositDetails.updatedRefundAmount;
    } else if (booking && booking.paymentDetails && booking.paymentDetails.depositDetails && booking.paymentDetails.depositDetails.refundStatus && booking.paymentDetails.depositDetails.refundStatus) {
      symbol = booking.paymentDetails.depositDetails.refundSymbol;
      if (booking.paymentDetails.depositDetails.refundSymbol === 'flat' && booking.paymentDetails.depositDetails.refundAmount > booking.paymentDetails.depositAmounts.paidAmount) {
        amount = booking.paymentDetails.depositAmounts.paidAmount;
      } else {
        amount = booking.paymentDetails.depositDetails.refundAmount;
      }
    }
    if (symbol === amountType[1]) {
      return `$${Utils.formatPrice(amount)}`;
    } else if (symbol === amountType[2]) {
      return `${amount}%`
    }
  };

  const getTotal = (title: string, order: any) => {
    let total = 0;
    const depAmounts = order.paymentDetails && order.paymentDetails.depositAmounts ? order.paymentDetails.depositAmounts : undefined;
    const depositDetail = depAmounts ? order.paymentDetails.depositAmounts : order.paymentDetails.depositDetails;
    // upfront total/ paid amount
    if (title === amountKeys.upfrontTotal) {
      if (depAmounts) {
        if (order.paymentDetails.depositDetails.upfrontDepositStatus && order.paymentDetails.depositDetails.upfrontDepositStatus !== 'false') {
          total = total + (depositDetail.upfront ? depositDetail.upfront : 0);
        } else {
          total = total + (depositDetail.grandTotalWAddon ? depositDetail.grandTotalWAddon : 0);
        }
      } else {
        total = total + order.paymentDetails.depositDetails.amount;
        if (order.paymentDetails.addon && order.paymentDetails.addon.total) {
          total = total + order.paymentDetails.addon.total;
        }
      }
    } else if (title === amountKeys.refundableAmount) {
      if (depositDetail.updatedRefundableAmount) {
        total = total + (depositDetail.updatedRefundableAmount);
      } else {
        total = total + (depositDetail.refundableAmount);
      }
    } else if (title === amountKeys.paidAmount) {
      if (depAmounts) {
        total = total + (depositDetail.paidAmount ? depositDetail.paidAmount : 0);
      } else {
        total = total + order.paymentDetails.depositDetails.amount;
        if (order.paymentDetails.addon && order.paymentDetails.addon.total) {
          total = total + order.paymentDetails.addon.total;
        }
      }
    }
    return total ? total.toFixed(2) : '0.00';
  };

  const handleConfirm = () => {
    handleCancelReservation();
  };

  const handleCancelReservation = async () => {
    setIsFormSubmitted(true);
    try {
      // const tempTax = getRoundedPrice(0.3 * booking.total, 2);
      console.log(bookingDetail);
      const tempTax = 0;
      const tempTotal = tempTax + selectedBooking.total
      let response;
      let req = {
        notificationFlag: true,
        outletId: selectedBooking.outletId,
        date: selectedBooking.date,
        bknTimestamp: selectedBooking.bknTimestamp ? selectedBooking.bknTimestamp : selectedBooking.start,
        outletName: selectedBooking.outletName,
        total: tempTotal,
        planName: selectedBooking.planName,
        venueType: selectedBooking.venueType,
        slot: selectedBooking.slot,
        totalGuests: selectedBooking.totalGuests,
        taxPer: 0,
        tax: tempTax,
        subTotal: selectedBooking.total,
        serviceId: selectedBooking.serviceId,
        resourceIds: selectedBooking.resourceIds,
        requestId: selectedBooking.requestId,
        bookingId: selectedBooking.bookingId,
        itemId: selectedBooking.itemId,
        serviceCategory: selectedBooking.serviceCategory,
        update: {
          status: "cancelled",
          cancelSource: "outlet-booking-popup",
          paymentDetails: selectedBooking.paymentDetails,
          region: selectedBooking.region ? selectedBooking.region : bookingDetail.region
        },
        cancelFlag: true,
        customerDetails: selectedBooking.customerDetails,
        overnightFlag: selectedBooking.overnightFlag,
        overnightDate: selectedBooking.overnightDate,
        createdDate: selectedBooking.createdDate
      };
      // response = await Asf.user.cancelReservation(req);
      response = await Asf.user.cancelBooking(req);
      handleBookingList();
      console.log(response);
      setOpenUploadDialog(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      setIsLoading(false)
    } catch (error) {
      console.log('Errors', error);
    }
    setIsFormSubmitted(false);
  };

  return (
    <>
      <Helmet>
        <title>Bookings</title>
      </Helmet>
      {/* <Spinner show={isLoading} /> */}
      <BookingsDialog
        open={openUploadDialog}
        title="Booking Detail"
        handleClose={() => { setOpenUploadDialog(false); dispatch(setBookingDetail(undefined)); }}
        okText="Yes, Cancel the booking"
        cancelText="No, Don't cancel the booking"
        handleOk={handleConfirm}
        disableAction={bookings && (bookings.status === bookingStatusList.cancel || bookings.status === bookingStatusList.done || bookings.status === bookingStatusList.wait || !bookings.serviceItemId) ? true : false}
        isSubmit={isFormSubmitted}
      >
        <BookingDetail
          bookings={bookings}
          handleSelBooking={(booking) => {
            setSelectedBooking(booking);
            dispatch(setBookingDetail(booking));
          }}
        />
      </BookingsDialog>
      <Box sx={{ minWidth: 700 }}>
        <Container maxWidth={settings.compact ? 'xl' : false} sx={{ p: 2 }}>
          <Box
            sx={{
              alignItems: 'center',
              display: 'flex',
              flexWrap: 'wrap',
              m: -1,
              p: 2
            }}
          >
            {/* <Box
              sx={{
                m: 1,
                width: '100%'
              }}
            >
              <Grid container spacing={2}>
                <Grid item md={3}>
                  <TextField
                    fullWidth
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      )
                    }}
                    onChange={(event): void => handleSearch(event.target.value)}
                    placeholder="Search"
                    sx={{ color: 'lightgrey' }}
                    variant="outlined"
                  />
                </Grid>
                {/* <Grid item md={2}>
                  <TextField
                    fullWidth
                    label="Filter"
                    onChange={(e) => handleFilter(e.target.value)}
                    select
                    SelectProps={{ native: true }}
                    value={filterText}
                    variant="outlined"
                  >
                    <option
                      key={0}
                      value={0}
                    >
                      Select
                    </option>
                    {bookingFilters.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </TextField>
                </Grid> */}
                {/* <Grid item md={1} sx={{
                  display: 'flex',
                  justifyContent: 'center'
                }}>
                  <Divider orientation="vertical" />
                </Grid> */}
                {/* <Grid item md={2}>
                  <TextField
                    fullWidth
                    label="Date Type"
                    onChange={(e) => handleDateFilter(e.target.value)}
                    select
                    SelectProps={{ native: true }}
                    value={dateText}
                    variant="outlined"
                  >
                    <option
                      key={0}
                      value={0}
                    >
                      Select
                    </option>
                    {bookingFilterType.map((status) => (
                      <option
                        key={status.key}
                        value={status.value}
                      >
                        {status.key}
                      </option>
                    ))}
                  </TextField>
                </Grid> */}
                {/* <Grid item md={2}>
                  <DesktopDatePicker
                    label="Date"
                    onChange={(date) => handleCalendarDate(date)}
                    renderInput={(inputProps) => (
                      <TextField
                        fullWidth
                        className=""
                        variant="outlined"
                        {...inputProps}
                        helperText=""
                        error={false}
                      />
                    )}
                    value={date}
                  />
                </Grid> */}
                {/* <Grid
                  item
                  md={2}
                  sx={{
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <Button
                    color="primary"
                    size="small"
                    type="button"
                    sx={{
                      float: 'right'
                    }}
                  >
                    <CSVLink
                      data={exportList}
                      headers={filterColumns(bookingList)}
                      filename={`${bookingList[0] && bookingList[0].outletName}.csv`}
                      onClick={(event, done) => handleExport(done)}
                      className='csv_link'
                    >
                      Export Bookings
                    </CSVLink>
                  </Button>

                  <Button
                    color="primary"
                    size="small"
                    type="button"
                    sx={{
                      float: 'right'
                    }}
                  >
                    <CSVLink
                      data={exportTransactionList}
                      headers={filterTransactionColumns(transactionList)}
                      filename={`${bookingList[0] && bookingList[0].outletName} transactions.csv`}
                      onClick={(event, done) => handleTransactionExport(done)}
                      className='csv_link'
                    >
                      Export Transactions
                    </CSVLink>
                  </Button>
                </Grid> */}
              {/* </Grid>
            </Box> */}
            {/* {isLimitExceed && (
              <Grid
                sx={{
                  backgroundColor: 'info.lighter',
                  color: 'info.dark',
                  p: 1.5,
                  mb: 2,
                  mx: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <InfoIcon sx={{ mr: 1, fontSize: '1.2rem' }} />
                <Typography variant="body2">
                  For this month, bookings will be visible day wise. Select a date to view its bookings.
                </Typography>
              </Grid>
            )}
            {isLoadingSeletcedDayBookings && (
              <Box
                sx={{
                  backgroundColor: 'warning.lighter',
                  color: 'warning.dark',
                  p: 1.5,
                  borderRadius: 1,
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 1
                }}
              >
                <CircularProgress
                  size={24}
                  sx={{ mr: 1.5 }}
                />
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontSize: '0.95rem',
                    fontWeight: 500
                  }}
                >
                  Fetching bookings specifically for {moment(date).format('MMMM D, YYYY')}. This may take a moment.
                </Typography>
              </Box>
            )} */}
            {isLoading || isLoadingSeletcedDayBookings ? <Skeleton variant="rectangular" width="100%" height={150} />
              :
              <Table width="700">
                <TableHead>
                  <TableRow>
                    {tableList.map((list) => (
                      <TableCell>
                        {list.label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                {bookingList && bookingList.length ? null : <Typography variant="h6" color="textSecondary" sx={{ m: 2 }}>No bookings to show</Typography>}
                {bookingList && searchResults && searchResults.map((item) => {
                  const e = 'working';
                  console.log(e);
                  return (
                    <TableBody>
                      <TableRow hover>
                        <TableCell
                          variant="head"
                        >
                          {item.bookingId ? item.bookingId : item.waitId}
                        </TableCell>
                        <TableCell>
                        {item.packageName}
                          {/* <div>
                            {item.customerDetails && item.customerDetails.name}
                          </div>
                          <div>
                            {item.customerDetails && item.customerDetails.email}
                          </div>
                          <div>
                            {item.customerDetails && item.customerDetails.phone}
                          </div> */}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div>{`${moment(item.createdDate).tz(outletRegion ? outletRegion : defaultRegion).format('DD MMM YYYY')}`}</div>
                            <div>{`${moment(item.createdDate).tz(outletRegion ? outletRegion : defaultRegion).format('hh:mm a')}`}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div>{`${moment(item.start).tz(outletRegion ? outletRegion : defaultRegion).format('DD MMM YYYY')}`}</div>
                            <div>{`${moment(item.start).tz(outletRegion ? outletRegion : defaultRegion).format('hh:mm a')}`}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {item && item.paymentDetails ? `$${Utils.formatPrice(getTotal(amountKeys.paidAmount, item))}` : 'NA'}
                        </TableCell>
                        <TableCell>
                          {item && item.paymentDetails && item.paymentDetails.depositDetails && item.paymentDetails.depositDetails.refundStatus ? (item.paymentDetails.depositDetails.refundType === 'partial' ? getRefundApplicable(item) : 'Full Refund') : 'No Refund'}
                        </TableCell>
                        <TableCell>
                          {item && item.paymentDetails && item.paymentDetails.depositDetails && item.paymentDetails.depositDetails.refundStatus ? `$${Utils.formatPrice(getTotal('refund', item))}` : 'NA'}
                        </TableCell>
                        <TableCell>
                          {getStatus(item.status)}
                        </TableCell>
                        <TableCell>
                          {checkPrinterConfig(detail) ?
                            <IconButton
                              onClick={() => StarWebBuilderLayout(item, detail)}
                              disabled
                            >
                              <PrintIcon fontSize="small" />
                            </IconButton>
                            : null}
                          <IconButton
                            onClick={() => handleBookingsClick(item)}
                            disabled
                          >
                            <ArrowRightIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  );
                })}
              </Table>
            }
          </Box>
        </Container>
      </Box>
      <TablePagination
        component="div"
        count={bookingList.length}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleLimitChange}
        page={page}
        rowsPerPage={limit}
        rowsPerPageOptions={[5, 10, 25]}
      />
    </>
  );
};

export default KioskBookings;
