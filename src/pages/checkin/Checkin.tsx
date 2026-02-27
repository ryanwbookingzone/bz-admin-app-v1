import React, { FC, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Tooltip from '@material-ui/core/Tooltip';
import {
  Typography,
  Grid,
  TextField,
  Divider,
  Button,
  Box,
  Avatar,
  Collapse
} from '@material-ui/core';
import EventIcon from '@material-ui/icons/Event';
import ScheduleIcon from '@material-ui/icons/Schedule';
import PeopleIcon from '@material-ui/icons/People';
import RoomIcon from '@material-ui/icons/Room';
import AttachMoneyIcon from '@material-ui/icons/AttachMoney';
import AssignmentIcon from '@material-ui/icons/Assignment';
import PersonOutlineIcon from '@material-ui/icons/PersonOutline';
import PhoneIcon from '@material-ui/icons/Phone';
import EmailIcon from '@material-ui/icons/Email';
import CakeIcon from '@material-ui/icons/Cake';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import BookingInfo from 'src/components/dashboard/calendar/BookingInfo';
import { cancelState, addonBookingState, defaultBookingStates, initiatedStates, successStates, inprogressStates, doneState, holdingStates } from 'src/utils/SelectOptions'
import LoadingButton from '@material-ui/lab/LoadingButton';
import moment from 'moment';
import 'moment-timezone';
import { bookingStatusList, serviceItemTypes } from 'src/constants';
import { useDispatch, useSelector } from 'src/store';
import { ConfirmDialogNew } from 'src/components/common';
import { useTranslation } from 'react-i18next';
import { formatPrice } from 'src/components/dashboard/calendar/PayUtils';

const Checkin = (props: any) => {
  const {
    setBookingState,
    bookingState,
    handleCancelClick,
    handleUpdateStatus,
    setIsRefund,
    onStepperClose,
    isMobile, isCalendar, handleCheckIn, isCheckin,
    outletId, handleCancel
  } = props;
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { promoDetails, bookingDetail, planQuestions, isSidebarOpen } = useSelector((state) => state.calendar);
  const [bookingStates, setBookingStates] = useState(defaultBookingStates);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<null | 'phone' | 'email' | 'reservationId'>(null);
  const [showAllGuests, setShowAllGuests] = useState<boolean>(false);
  const [showAllAddons, setShowAllAddons] = useState<boolean>(false);
  const [customerExpanded, setCustomerExpanded] = useState<boolean>(false);
  // target content area height relative to viewport (keeps content above footer/stepper)
  const CONTENT_VH_OFFSET_PX = 222; // fixed: viewport minus 250px for header/footer spacing
  const [questionsOpen, setQuestionsOpen] = useState<boolean>(true);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const [contentHeightPx, setContentHeightPx] = useState<number | null>(null);
  const [footerHeightPx, setFooterHeightPx] = useState<number>(0);


  const handleToggleCustomer = () => {
    setCustomerExpanded(prev => !prev);
  };

  const formatKeyFacts = () => {
    const start = bookingDetail?.start;
    const end = bookingDetail?.end;
    const formattedStart = start ? moment(start).format('DD MMM, h:mm A') : '';
    const durationMins = start && end ? moment(end).diff(moment(start), 'minutes') : (bookingDetail?.duration || bookingDetail?.slotDuration || '');
    const pax = bookingDetail?.totalGuests || '';
    const space = bookingDetail?.tableName || bookingDetail?.venueResources?.name || '';
    const totalAmount = bookingDetail?.paymentDetails?.depositAmounts?.displayTotal ? formatPrice(bookingDetail.paymentDetails.depositAmounts.displayTotal) : '';
    const amountDue = bookingDetail?.paymentDetails?.depositAmounts?.balance ? formatPrice(bookingDetail.paymentDetails.depositAmounts.balance) : '';
    const planTitle = bookingDetail?.planName || bookingDetail?.title || '';

    return {
      formattedStart,
      durationMins,
      pax,
      space,
      totalAmount,
      amountDue,
      planTitle
    };
  };

  // Dynamically compute scrollable content height so it always sits above footer
  useLayoutEffect(() => {
    const computeHeights = () => {
      const viewportH = window.innerHeight || document.documentElement.clientHeight;
      const contentTop = contentScrollRef.current?.getBoundingClientRect().top ?? 0;
      const footerH = footerRef.current?.getBoundingClientRect().height ?? 0;
      setFooterHeightPx(footerH);
      const bottomGap = 16; // small breathing room above footer
      const h = Math.max(200, Math.floor(viewportH - contentTop - footerH - bottomGap));
      setContentHeightPx(h);
    };
    computeHeights();
    const onResize = () => computeHeights();
    window.addEventListener('resize', onResize);
    // Observe footer size changes (buttons loading, text changes etc.)
    const ResizeObs = (window as any).ResizeObserver;
    const ro = ResizeObs ? new ResizeObs(() => computeHeights()) : null;
    if (ro && footerRef.current) {
      ro.observe(footerRef.current);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      if (ro) {
        ro.disconnect();
      }
    };
    // Recompute when UI sections expand/collapse or sidebar moves layout
  }, [customerExpanded, questionsOpen, isSidebarOpen]);

  const handleCopyToClipboard = (value: string, field: 'phone' | 'email' | 'reservationId') => {
    if (!value) { return; }
    try {
      navigator.clipboard.writeText(String(value));
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1200);
    } catch (e) {
      // noop
    }
  };

  const getInitials = (fullName?: string) => {
    if (!fullName) { return 'G'; }
    const parts = String(fullName).trim().split(/\s+/);
    const first = parts[0]?.[0] || '';
    const second = parts[1]?.[0] || '';
    return `${first}${second}`.toUpperCase() || 'G';
  };

  useEffect(() => {
    if (bookingDetail && Object.keys(bookingDetail).length) {

      if (bookingDetail.serviceItemType === serviceItemTypes.BN) {
        if (bookingDetail.status === bookingStatusList.initiated) {
          if (bookingDetail.paymentDetails.depositAmounts.balance === 0 && !bookingDetail.splitPayment) {
            setBookingStates(successStates);
            setBookingState(bookingStatusList.success);
          } else {
            setBookingStates(initiatedStates);
            setBookingState(bookingDetail.status);
          }
        } else if (bookingDetail.status === bookingStatusList.inProgress) {
          setBookingStates(inprogressStates);
          setBookingState(bookingDetail.status);
        } else if (bookingDetail.status === bookingStatusList.done) {
          setBookingStates(doneState);
          setBookingState(bookingDetail.status);
        } else if (bookingDetail.status === bookingStatusList.holding) {
          if (bookingDetail.paymentDetails.status === false || bookingDetail.paymentDetails.status === 'false') {
            setBookingStates(holdingStates);
            setBookingState(bookingDetail.status);
          } else if (bookingDetail.paymentDetails.status && bookingDetail.paymentDetails.depositAmounts.balance === 0) {
            setBookingStates(successStates);
            setBookingState(bookingStatusList.success);
          } else {
            setBookingStates(initiatedStates);
            setBookingState(bookingStatusList.initiated);
          }
        } else if (bookingDetail.status === bookingStatusList.success || bookingDetail.paymentDetails.depositAmounts.balance === 0) {
          setBookingStates(successStates);
          setBookingState(bookingStatusList.success);
        }
      } else if (bookingDetail.serviceItemType === serviceItemTypes.GC) {
        setBookingStates(doneState);
        setBookingState(bookingDetail.status);
      }

    }
  }, [bookingDetail]);

  const checkRefundTime = () => {
    let refundTime;
    const currentTime = new Date().valueOf();
    if (bookingDetail && bookingDetail.paymentDetails.depositDetails.refundStatus === true || bookingDetail.paymentDetails.depositDetails.refundStatus === 'true') {
      if (bookingDetail.paymentDetails.depositDetails.period === 'hrs' && bookingDetail.paymentDetails.depositDetails.timeAdvanceValue) {
        refundTime = moment(bookingDetail.start).add(-bookingDetail.paymentDetails.depositDetails.timeAdvanceValue, 'hours').valueOf();
      } else {
        refundTime = moment(bookingDetail.start).add(-bookingDetail.paymentDetails.depositDetails.timeAdvanceValue, 'days').valueOf();
      }
      console.log(refundTime, currentTime);
      if (currentTime < refundTime) {
        setIsRefund(true);
      } else {
        setIsRefund(false);
      }
    }
  };

  const handleStatusChange = () => {
    if (bookingState === 'cancel') {
      checkRefundTime();
      handleCancelClick('button');
    } else if (bookingState === bookingStatusList.inProgress) {
      handleCancelClick('button', bookingStatusList.inProgress);
    } else if (bookingState === 'checkin') {
      handleCheckIn(bookingDetail);
    } else {
      handleUpdateStatus();
    }
  };

  const isValidCheckin = (data) => {
    if (data && (data.outletId === outletId && data.status === bookingStatusList.success && !data.checkIn)) {
      return true;
    } else {
      return false;
    }
  };

  const showMessage = (data) => {
    if (data && (data.status === bookingStatusList.success || data.status === bookingStatusList.done)) {
      return false;
    }
    return true;
  };

  const showHonorAndAge = (type?: number) => {
    let honor = planQuestions && planQuestions.length && planQuestions.find((pq: any) => pq.type === 1);
    let age = planQuestions && planQuestions.length && planQuestions.find((pq: any) => pq.type === 2);
    if (bookingDetail.customerDetails.guestHonorName || bookingDetail.customerDetails.guestHonorAge || honor || age) {
      if (!type) {
        return true;
      } else if (type === 1 && (bookingDetail.customerDetails.guestHonorName || honor)) {
        return bookingDetail.customerDetails.guestHonorName !== undefined ? bookingDetail.customerDetails.guestHonorName : honor.answer;
      } else if (type === 2 && (bookingDetail.customerDetails.guestHonorAge || age)) {
        return bookingDetail.customerDetails.guestHonorAge !== undefined ? bookingDetail.customerDetails.guestHonorAge : age.answer;
      }
    }
    return false;
  }

  return (
    <>
      <ConfirmDialogNew
        cancelText="No, Don't Cancel it"
        color="error"
        okText="Yes, Cancel it"
        open={openDialog}
        title="Cancel Reservation"
        handleClose={() => { setOpenDialog(false) }}
        handleOk={() => { setOpenDialog(true); handleCancel(true); }}
      >
        <Box width="430px">
          <Typography variant="h6" color="textPrimary" >{t(`warningMsg`)}</Typography>
        </Box>
      </ConfirmDialogNew>
      <Box
        ref={contentScrollRef}
        sx={{
          mx: { xs: 1, sm: 2, md: 3 },
          mt: 1,
          p: { xs: 1.5, sm: 2, md: 2.5 },
          bgcolor: 'background.paper',
          boxShadow: 2,
          height: contentHeightPx !== null
            ? `${contentHeightPx}px`
            : { xs: `calc(100vh - ${CONTENT_VH_OFFSET_PX}px)`, sm: `calc(100vh - ${CONTENT_VH_OFFSET_PX}px)` },
          overflowY: 'auto',
          pb: `${Math.max(footerHeightPx, 88) + 24}px`, // ensure last content never sits under footer
          // hide scrollbars by default
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { width: 0, height: 0 },
          '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
          '&::-webkit-scrollbar-thumb': { backgroundColor: 'transparent', borderRadius: 8 },
          // show on hover
          '&:hover': { scrollbarWidth: 'thin' },
          '&:hover::-webkit-scrollbar': { width: '8px', height: '8px' },
          '&:hover::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(0,0,0,0.3)' },
          '&:hover::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
          // responsive typography sizing for mobile (exclude headings)
          '& .MuiTypography-body1': { fontSize: { xs: '0.7rem', sm: '1rem' } },
          '& .MuiTypography-body2': { fontSize: { xs: '0.7rem', sm: '0.9rem' } },
          '& .MuiTypography-caption': { fontSize: { xs: '0.7rem', sm: '0.75rem' } }
        }}
      >
        {/* Meta header row (Reservation ID + Status) */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="caption" color="textSecondary" sx={{ display: { xs: 'none', sm: 'inline' }, fontSize: { xs: 10, sm: 12 } }}>Reservation ID</Typography>
            {(() => {
              const reservationId = bookingDetail.bookingId ? bookingDetail.bookingId : bookingDetail.waitId;
              const reservationIdStr = reservationId ? `#${reservationId}` : '';
              return (
                <Tooltip title={copiedField === 'reservationId' ? 'Copied!' : 'Click to copy'} arrow>
                  <Typography
                    variant="h6"
                    color="textPrimary"
                    role="button"
                    tabIndex={0}
                    aria-label="Copy reservation id"
                    onClick={() => handleCopyToClipboard(String(reservationId), 'reservationId')}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleCopyToClipboard(String(reservationId), 'reservationId'); }}
                    sx={{ cursor: 'pointer', userSelect: 'text', fontSize: { xs: '1rem', sm: '1.1rem' }, lineHeight: 1.2 }}
                  >
                    {reservationIdStr}
                  </Typography>
                </Tooltip>
              );
            })()}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {bookingDetail && bookingDetail.status ? (
              <>
                <Typography variant="caption" color="textSecondary" sx={{ display: { xs: 'none', sm: 'inline' }, fontSize: { xs: 10, sm: 12 } }}>Status</Typography>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: bookingDetail.backgroundColor || 'primary.main' }} />
                  <Typography variant="h6" color="textPrimary" sx={{ fontSize: { xs: '1rem', sm: '1.1rem' }, lineHeight: 1.2 }}>
                    {bookingDetail?.status ? `${String(bookingDetail.status).charAt(0).toUpperCase()}${String(bookingDetail.status).slice(1)}` : ''}
                  </Typography>
                </Box>
              </>
            ) : null}
          </Box>
        </Box>
        <Box sx={{ mt: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'background.paper', overflow: 'hidden' }}>
          <Box
            role="button"
            tabIndex={0}
            aria-expanded={customerExpanded}
            aria-label="Customer details"
            onClick={handleToggleCustomer}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleToggleCustomer(); }}
            sx={{
              p: 1.25,
              borderTopLeftRadius: 6,
              borderTopRightRadius: 6,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
              transition: 'transform 160ms ease, box-shadow 220ms ease, background-color 200ms ease',
              '&:hover': { transform: 'translateY(-1px)', boxShadow: 2, bgcolor: 'rgba(99,102,241,0.06)' }
            }}
          >
            <Box sx={{ p: 0.75, borderRadius: '50%', backgroundImage: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(59,130,246,0.25))', boxShadow: 1 }}>
              <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main', fontWeight: 700 }}>
                {getInitials(bookingDetail.title || bookingDetail.customerDetails.name)}
              </Avatar>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5, minWidth: 0 }}>
              <Typography variant="subtitle1" color="textPrimary" sx={{ fontWeight: 700, fontSize: { xs: '0.95rem', sm: '1rem' }, maxWidth: { xs: '100%', md: 320 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {bookingDetail.title || bookingDetail.customerDetails.name}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.25, color: 'text.secondary' }}>
                <Tooltip title="Click to copy phone" arrow>
                  <Box
                    role="button"
                    tabIndex={0}
                    aria-label="Copy phone number"
                    onClick={(e) => { e.stopPropagation(); handleCopyToClipboard(bookingDetail.customerDetails.phone, 'phone'); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); handleCopyToClipboard(bookingDetail.customerDetails.phone, 'phone'); } }}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, cursor: 'pointer', '&:hover .text': { textDecoration: 'underline' } }}
                  >
                    <PhoneIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    <Typography className="text" variant="body2" sx={{ maxWidth: 360 }} noWrap title={bookingDetail.customerDetails.phone}>
                      {bookingDetail.customerDetails.phone}
                    </Typography>
                  </Box>
                </Tooltip>
                <Tooltip title="Click to copy email" arrow>
                  <Box
                    role="button"
                    tabIndex={0}
                    aria-label="Copy email address"
                    onClick={(e) => { e.stopPropagation(); handleCopyToClipboard(bookingDetail.customerDetails.email, 'email'); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); handleCopyToClipboard(bookingDetail.customerDetails.email, 'email'); } }}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, cursor: 'pointer', '&:hover .text': { textDecoration: 'underline' } }}
                  >
                    <EmailIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    <Typography className="text" variant="body2" sx={{ maxWidth: 360 }} noWrap title={bookingDetail.customerDetails.email}>
                      {bookingDetail.customerDetails.email}
                    </Typography>
                  </Box>
                </Tooltip>
              </Box>
            </Box>
            <Box
              sx={{
                ml: 'auto',
                display: 'flex',
                alignItems: 'center',
                color: 'text.secondary',
                transition: 'transform 160ms ease',
                transform: customerExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
              }}
              aria-hidden="true"
            >
              <ExpandMoreIcon />
            </Box>
          </Box>
          {/* guest of honor details */}
          <Collapse in={customerExpanded}>
            <Box sx={{ px: 1, pb: 1 }}>
              <Grid container spacing={1}>
                {showHonorAndAge() ? (
                  <>
                    <Grid item md={6} xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1, pt: 2, pb: 1, borderRadius: 1, bgcolor: 'action.hover' }}>
                        <PersonOutlineIcon fontSize="small" />
                        <Box>
                          <Typography variant="caption" color="textSecondary">Guest of Honor</Typography>
                          <Typography variant="body2" color="textPrimary" noWrap title={String(showHonorAndAge(1))}>{showHonorAndAge(1)}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item md={6} xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, borderRadius: 1, bgcolor: 'action.hover' }}>
                        <CakeIcon fontSize="small" />
                        <Box>
                          <Typography variant="caption" color="textSecondary">Age / DOB</Typography>
                          <Typography variant="body2" color="textPrimary" noWrap title={String(showHonorAndAge(2))}>{showHonorAndAge(2)}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </>
                ) : (
                  <Grid item xs={12}>
                    <Typography variant="caption" color="textSecondary">No guest of honor details provided.</Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          </Collapse>
          {/* booking details */}
          <Divider />
          <Box sx={{ p: 1 }}>
            {(() => {
              const { pax, space, totalAmount, amountDue, planTitle } = formatKeyFacts();
              const labelStyle = { textTransform: 'uppercase' as const, letterSpacing: 0.5, opacity: 0.7 };
              const items: any[] = [];
              if (planTitle) items.push({ key: 'plan', icon: <AssignmentIcon fontSize="medium" color="primary" style={{ opacity: 0.68 }} />, label: <Typography variant='caption' color="textPrimary">Plan</Typography>, value: planTitle });
              if (bookingDetail?.start) {
                const region = bookingDetail?.region;
                const hasTz = (moment as any)?.tz;
                const startMoment = region && hasTz ? (moment as any).tz(bookingDetail.start, region) : moment(bookingDetail.start);
                const endMoment = bookingDetail?.end ? (region && hasTz ? (moment as any).tz(bookingDetail.end, region) : moment(bookingDetail.end)) : null;
                const dateStr = startMoment.format('DD MMM, YYYY');
                const startStr = startMoment.format('h:mm A');
                const endStr = endMoment ? endMoment.format('h:mm A') : null;
                const timeRange = endStr ? `${startStr} - ${endStr}` : startStr;
                const tzAbbr = region && hasTz ? startMoment.format('z') : '';
                const dateTimeNode = (
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="body2" color="textPrimary" sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>{dateStr}</Typography>
                    <Typography variant="body2" color="textPrimary" sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>{timeRange}</Typography>
                    {/* {tzAbbr ? <Typography variant="caption" color="textSecondary">{tzAbbr}</Typography> : null} */}
                  </Box>
                );
                items.push({ key: 'start', icon: <EventIcon fontSize="medium" color="primary" style={{ opacity: 0.68 }} />, label: <Typography variant='caption' color="textPrimary">Date & Time</Typography>, value: dateTimeNode });
                // if (pax) {
                //   items.push({
                //     key: 'pax',
                //     icon: <PeopleIcon fontSize="medium" color="primary" style={{ opacity: 0.68 }} />,
                //     label: 'Guests',
                //     value: (<Typography variant="body2">{pax}</Typography>)
                //   });
                // }
              }
              // Venue details (Service Category + Resources) stacked like Date & Time
              const serviceCategoryTop = bookingDetail?.serviceCategory || '';
              const venueResourcesTopRaw = bookingDetail?.resourceIds || bookingDetail?.resources || bookingDetail?.resourceNames || [];
              const venueResourcesTopNames: string[] = Array.isArray(venueResourcesTopRaw)
                ? venueResourcesTopRaw
                  .map((r: any) => {
                    if (r && typeof r === 'object') {
                      return String(r.name ?? r.title ?? r.label ?? r.resourceName ?? r.tableName ?? r.roomName ?? r.id ?? r._id ?? '');
                    }
                    return r != null ? String(r) : '';
                  })
                  .filter(Boolean)
                : (venueResourcesTopRaw ? [String(venueResourcesTopRaw)] : []);
              if (serviceCategoryTop || venueResourcesTopNames.length) {
                const venueNode = (
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    {serviceCategoryTop ? <Typography variant="body2" color="textPrimary">{serviceCategoryTop}</Typography> : null}
                    {venueResourcesTopNames.length ? (
                      <Typography variant="body2" color="textPrimary">{venueResourcesTopNames.join(', ')}</Typography>
                    ) : null}
                  </Box>
                );
                items.push({ key: 'venue', icon: <RoomIcon fontSize="medium" color="primary" style={{ opacity: 0.68 }} />, label: <Typography variant='caption' color="textPrimary">Venue Details</Typography>, value: venueNode });
              }
              // if (durationMins) items.push({ key: 'duration', icon: <ScheduleIcon fontSize="small" />, label: 'Duration', value: `${durationMins} mins` });
              if (space) items.push({ key: 'space', icon: <RoomIcon fontSize="medium" color="primary" style={{ opacity: 0.68 }} />, label: 'Space', value: space });
              if (typeof totalAmount !== 'undefined' || typeof amountDue !== 'undefined') {
                const paymentNode = (
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    {totalAmount ? <Typography variant="body2" color="textPrimary">Total: ${totalAmount}</Typography> : null}
                    {typeof amountDue !== 'undefined' && amountDue !== '' ? <Typography variant="body2" color="textPrimary">Due: ${amountDue}</Typography> : null}
                  </Box>
                );
                items.push({ key: 'pay', icon: <AttachMoneyIcon fontSize="medium" color="primary" style={{ opacity: 0.68 }} />, label: <Typography variant='caption' color="textPrimary">Payment</Typography>, value: paymentNode });
              }
              if (!items.length) { return null; }
              const primaryKeys = new Set(['plan', 'start', 'venue', 'pay']);
              const primaryItems = items.filter((it) => primaryKeys.has(it.key));
              const otherItems = items.filter((it) => !primaryKeys.has(it.key));
              return (
                <>
                  {primaryItems.length ? (
                    <Grid container spacing={1}>
                      {primaryItems.map((it) => (
                        <Grid key={it.key} item xs={6} sm={6} md={3}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <Tooltip title={it.label} placement="top" arrow>
                              <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', opacity: { xs: 0.6, sm: 0.8 } }}>
                                {it.icon}
                              </Box>
                            </Tooltip>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="caption" style={labelStyle} sx={{ fontSize: { xs: 10, sm: 12 }, display: 'block' }}>{it.label}</Typography>
                              {typeof it.value === 'string' ? (
                                <Typography
                                  variant="body1"
                                  color="textPrimary" sx={{
                                    fontWeight: 600,
                                    fontSize: { xs: '0.95rem', sm: '1rem' },
                                    whiteSpace: it.key === 'plan' ? 'normal' : 'nowrap',
                                    wordBreak: it.key === 'plan' ? 'break-word' : 'normal'
                                  }}
                                  noWrap={it.key !== 'plan'}
                                  title={it.key !== 'plan' ? (it.value as string) : undefined}
                                >
                                  {it.value}
                                </Typography>
                              ) : (
                                it.value
                              )}
                            </Box>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  ) : null}
                  {otherItems.length ? (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 1, sm: 2 }, mt: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
                      {otherItems.map((it) => (
                        <Box key={it.key} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: { xs: '100%', sm: 'auto' } }}>
                          <Tooltip title={it.label} placement="top" arrow>
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', opacity: { xs: 0.6, sm: 0.8 } }}>
                              {it.icon}
                            </Box>
                          </Tooltip>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="caption" color="textPrimary" style={labelStyle} sx={{ fontSize: { xs: 10, sm: 12 } }}>{it.label}</Typography>
                            {typeof it.value === 'string' ? (
                              <Typography variant="body1" color="textPrimary" sx={{ fontWeight: 600, whiteSpace: { xs: 'normal', sm: 'nowrap' } }} title={it.value}>{it.value}</Typography>
                            ) : (
                              it.value
                            )}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  ) : null}
                </>
              );
            })()}
          </Box>
        </Box>

        {/* questions details */}
        <Divider sx={{ my: 1 }} />
        <Box sx={{ pt: 0 }}>
          {(() => {
            const sectionTitleSx = { textTransform: 'uppercase' as const, letterSpacing: 0.6, opacity: 0.7, mb: 0.5 };
            return (
              <Box sx={{ gridColumn: { xs: '1 / -1', md: '1 / 2' }, textAlign: 'left', border: '1px solid', borderColor: 'divider', borderRadius: 0.5, overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5, py: 1, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="subtitle2" color="textPrimary" sx={{ fontWeight: 700, fontSize: { xs: 12, sm: 16 } }}>Waiver Information</Typography>
                  <Button size="small" onClick={() => setQuestionsOpen((p) => !p)}>{questionsOpen ? 'Hide' : 'Show'}</Button>
                </Box>
                <Collapse in={questionsOpen}>
                  {(() => {
                    const answersRaw: any[] = Array.isArray(planQuestions as any) ? (planQuestions as any) : [];

                    const pwaAnswers = answersRaw
                      .filter((qa: any) => {
                        const flag =
                          qa?.showinPWA ??
                          qa?.showInPWA ??
                          qa?.showinPwa ??
                          qa?.showinpwa;
                        if (typeof flag === 'boolean') { return flag; }
                        if (typeof flag === 'string') { return flag.toLowerCase() === 'true'; }
                        return false;
                      })
                      .filter((qa) => (qa as any)?.question);
                    if (!pwaAnswers.length) {
                      return <Typography variant="body2" color="textPrimary">No questions</Typography>;
                    }
                    return (
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr' },
                          columnGap: 2,
                          rowGap: 1,
                          mt: 1,
                          px: 1.5,
                          pb: 1,
                          // Add internal scrolling for long waiver content on mobile and iPad sizes
                          maxHeight: { xs: '45vh', sm: '50vh', md: '55vh', lg: 'none' },
                          overflowY: { xs: 'auto', sm: 'auto', md: 'auto', lg: 'visible' },
                          WebkitOverflowScrolling: 'touch'
                        }}
                      >
                        {pwaAnswers.map((qa: any, idx: number) => {
                          const subs: any[] = Array.isArray(qa?.submissions) ? qa.submissions : [];

                          return (
                            <Box key={`${qa?.id || qa?.question || 'q'}-${idx}`} sx={{ display: 'flex', flexDirection: 'column' }}>
                              <Typography variant="subtitle2" color="textPrimary">{qa.question}</Typography>
                              {qa.answer ? <Typography variant="body2" color="textPrimary">{qa.answer}</Typography> : null}
                              {subs.length ? (
                                <Box sx={{ mt: 0.5, pl: 1, borderLeft: '2px solid', borderColor: 'divider' }}>
                                  {subs.map((s, sidx) => {
                                    const val = s?.value;
                                    const renderObject = (obj: any, key: string) => {
                                      const kv = Object.entries(obj || {}).map(([k, v]) => `${k}: ${String(v ?? '')}`).join(', ');
                                      return (
                                        <Typography key={key} variant="caption" color="textPrimary" component="div" sx={{ display: 'block' }}>
                                          {kv}
                                        </Typography>
                                      );
                                    };
                                    if (Array.isArray(val)) {
                                      // value can be an array of strings/objects or nested arrays
                                      const flat = (val as any[]).flat ? (val as any[]).flat(Infinity) : ([] as any[]).concat(...val);
                                      return (
                                        <Box key={`${qa?.id || 'q'}-sub-${sidx}`} sx={{ mb: 0.25 }}>
                                          {flat.map((item: any, j: number) => (
                                            typeof item === 'object' && item !== null
                                              ? renderObject(item, `${qa?.id || 'q'}-sub-${sidx}-obj-${j}`)
                                              : (
                                                <Typography key={`${qa?.id || 'q'}-sub-${sidx}-val-${j}`} variant="caption" color="textPrimary" component="div" sx={{ display: 'block' }}>
                                                  {String(item ?? '')}
                                                </Typography>
                                              )
                                          ))}
                                        </Box>
                                      );
                                    }
                                    if (typeof val === 'object' && val !== null) {
                                      return renderObject(val, `${qa?.id || 'q'}-sub-${sidx}-obj`);
                                    }
                                    return (
                                      <Typography key={`${qa?.id || 'q'}-sub-${sidx}`} variant="caption" color="textPrimary" component="div" sx={{ display: 'block' }}>
                                        {String(val ?? '')}
                                      </Typography>
                                    );
                                  })}
                                </Box>
                              ) : null}
                            </Box>
                          );
                        })}
                      </Box>
                    );
                  })()}
                </Collapse>
              </Box>
            );
          })()}
        </Box>

        {/* guests and addon details */}
        {/* <Box sx={{ mt: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2, bgcolor: 'background.paper', overflow: 'hidden' }}> */}
        <Divider sx={{ mt: 1 }} />
        <Box sx={{ p: 1, pb: 3 }}>
          {(() => {
            const guests: Array<{ name: string; count?: number; qty?: number; itemsIncluded?: any; gameCardIncluded?: any; gamecards?: any }> =
              bookingDetail?.guests?.map((g: any) => ({
                name: String(g?.name || g?.guestName || g?.label || 'Guest'),
                count: typeof g?.count !== 'undefined' ? Number(g.count) : (typeof g?.qty !== 'undefined' ? Number(g.qty) : undefined),
                itemsIncluded: g?.itemsIncluded,
                gameCardIncluded: g?.gameCardIncluded ?? g?.gamecards
              })) || [];
            const addons: Array<{ name: string; count?: number; qty?: number }> = bookingDetail?.addonItems?.map((a: any) => ({
              name: String(a?.name || a?.title || a?.label || 'Addon'),
              count: typeof a?.count !== 'undefined' ? Number(a.count) : (typeof a?.qty !== 'undefined' ? Number(a.qty) : undefined)
            })) || [];

            const sectionTitleSx = { textTransform: 'uppercase' as const, letterSpacing: 0.6, opacity: 0.7, mb: 0.5 };

            return (
              <Box sx={{ display: { xs: 'flex', sm: 'grid' }, flexDirection: { xs: 'column', sm: 'initial' }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr' }, gap: { xs: 0.75, sm: 1 } }}>
                {/* guest details (per-guest with included items/gamecards) */}
                <Box>
                  <Typography variant='caption' color="textPrimary" style={sectionTitleSx} sx={{ fontSize: { xs: 10, sm: 12 } }}>Guests Details</Typography>
                  {guests.length ? (() => {
                    const toNames = (arr: any): string[] => {
                      if (!arr) return [];
                      if (Array.isArray(arr)) {
                        return arr
                          .map((it: any) => {
                            if (it && typeof it === 'object') {
                              return String(it.name ?? it.title ?? it.label ?? it.item ?? it.card ?? it.type ?? '');
                            }
                            return it != null ? String(it) : '';
                          })
                          .filter(Boolean);
                      }
                      return [String(arr)];
                    };
                    // total guests prefers explicit total, otherwise sum of counts/qty, fallback to guests.length
                    const derivedGuests = guests.reduce((acc: number, g: any) => acc + (Number(g?.count ?? g?.qty ?? 1)), 0);
                    const totalGuests = typeof bookingDetail?.totalGuests !== 'undefined'
                      ? Number(bookingDetail.totalGuests)
                      : derivedGuests || guests.length;

                    return (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        <Typography variant="body2" color="textPrimary">{`Guests: ${totalGuests}`}</Typography>
                        {(showAllGuests ? guests : guests.slice(0, 3)).map((g, idx) => {
                          const count = Number(g?.count || 1);
                          const toCounts = (arr: any[]): string[] => {
                            if (!arr) return [];
                            const map: Record<string, number> = {};
                            arr.forEach((it: any) => {
                              // resolve display name
                              const name = typeof it === 'object'
                                ? String(it.name ?? it.title ?? it.label ?? it.item ?? it.card ?? it.type ?? '')
                                : (it != null ? String(it) : '');
                              if (!name) { return; }
                              // resolve count from item, default 1
                              const inc = typeof it === 'object'
                                ? Number(it.count || 1)
                                : 1;
                              map[name] = (map[name] || 0) + (isNaN(inc) ? 1 : inc);
                            });
                            return Object.entries(map).map(([n, c]) => `${n} x${c}`);
                          };
                          const itemEntries = toCounts((g as any).itemsIncluded);
                          const cardEntries = toCounts((g as any).gameCardIncluded ?? (g as any).gamecards);
                          return (
                            <Box key={`guest-${idx}`} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }} color="textPrimary" noWrap>
                                {`${String(g?.name || 'Guest')} x${count}`}
                              </Typography>
                              {itemEntries.length ? (
                                <Typography variant="body2" color="textSecondary">
                                  Items included: {itemEntries.join(', ')}
                                </Typography>
                              ) : null}
                              {cardEntries.length ? (
                                <Typography variant="body2" color="textSecondary">
                                  Gamecards included: {cardEntries.join(', ')}
                                </Typography>
                              ) : null}
                            </Box>
                          );
                        })}
                        {guests.length > 3 ? (
                          <Button size="small" onClick={() => setShowAllGuests((p) => !p)}>
                            {showAllGuests ? 'Show less' : 'Show more'}
                          </Button>
                        ) : null}
                      </Box>
                    );
                  })() : (
                    <Typography variant="body2" color="textSecondary">No guests listed</Typography>
                  )}
                </Box>
                {/* addons details */}
                <Box>
                  <Typography variant='caption' color="textPrimary" style={sectionTitleSx} sx={{ fontSize: { xs: 10, sm: 12 } }}>Addons</Typography>
                  {addons.length ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {(showAllAddons ? addons : addons.slice(0, 3)).map((a, idx) => (
                        <Box key={`${a.name}-${idx}`} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" color="textPrimary">{a.name}</Typography>
                          {typeof a.count !== 'undefined' ? <Typography variant="body2" color="textPrimary">- {a.count}</Typography> : null}
                        </Box>
                      ))}
                      {addons.length > 3 ? (
                        <Button size="small" onClick={() => setShowAllAddons((p) => !p)}>
                          {showAllAddons ? 'Show less' : 'Show more'}
                        </Button>
                      ) : null}
                    </Box>
                  ) : (
                    <Typography color="textSecondary" className='bz-italic' sx={{ fontSize: { xs: 10, sm: 12 } }}>No addons selected</Typography>
                  )}
                </Box>
              </Box>
            );
          })()}
        </Box>

        {/* Moved the Waiver Information to the Up in the page for better visibility */}

        {/* footer */}
        <Grid
          container
          xs={12}
          md={12}
          sx={{
            position: "fixed",
            bottom: 8,
            width: 'auto',
            // Offset for sidebar on desktop so footer does not sit under it
            left: { xs: 8, md: isSidebarOpen ? 288 : 24 },
            right: 8,
            bgcolor: 'background.paper',
            py: '12px',
            px: 1,
            borderTop: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            boxShadow: 1,
            backdropFilter: 'none',
            pb: 'calc(env(safe-area-inset-bottom, 0) + 12px)'
          }}
          ref={footerRef}
        >
          <Divider />
          <Grid xs={12} sx={{ px: 1, pb: 1 }}>
            <Typography color="textSecondary" variant="body2">
              {showMessage(bookingDetail) ? "Please complete the payment to checkin." : ""}
            </Typography>
          </Grid>
          <Grid xs={6} sx={{ pl: 1, pr: 0.5 }}>
            <LoadingButton
              sx={{ width: "100%", fontSize: { xs: '0.8rem', sm: '0.9rem' }, py: { xs: 0.5, sm: 0.75 } }}
              color="primary"
              size="small"
              variant="contained"
              type="button"
              disabled={!isValidCheckin(bookingDetail)}
              pending={isCheckin}
              // onClick={() => handleCancelClick('button')}
              onClick={() => handleCheckIn(bookingDetail)}
            >
              {bookingDetail.checkIn ? "Checked-in" : "Check in"}
            </LoadingButton>
          </Grid>
          <Grid xs={6} sx={{ pl: 0.5, pr: 1 }}>
            <LoadingButton
              sx={{ width: "100%", fontSize: { xs: '0.8rem', sm: '0.9rem' }, py: { xs: 0.5, sm: 0.75 } }}
              color="primary"
              size="small"
              variant="outlined"
              type="button"
              onClick={() => onStepperClose()}
            >
              Cancel
            </LoadingButton>
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default Checkin; 