import { Box, Button, Container, Divider, Grid, Typography } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import SplitPaymentForm from './SplitPaymentForm';
import { useDispatch, useSelector } from 'src/store';
import { Utils } from "src/services/Utils";
import { onClose, onSplitPay, setIsSplit, setSplitPayDetails } from 'src/slices/payment';
import { splitPaymentJson } from 'src/utils/ServicesJson';
import { useTranslation } from "react-i18next";
import useSettings from "src/hooks/useSettings";
import WarningRoundedIcon from '@material-ui/icons/WarningRounded';
import PaidIcon from '@material-ui/icons/Paid';
import { split } from 'lodash';
import { getUpdatedSplitDetails } from '../PayUtils';

const SplitDetail = (props: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { settings } = useSettings();
  const { bookingDetail } = useSelector((state) => state.calendar);
  const { splitPayDetails, isSplit } = useSelector((state) => state.payment);
  const { payableAmount } = props;
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);

  useEffect(() => {
    // get updated split details with calculated keys
    if (splitPayDetails && splitPayDetails.totalSplitAmount === undefined || splitPayDetails.totalSplitAmount === 0) {
      const updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitPayDetails));
      dispatch(setSplitPayDetails(updatedSplitDetail));
    }
    
  }, []);

  return (
    <>
      <Divider flexItem />
      <Box sx={{ mb: 1, mt: 2, mx: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 2, pb: 0, pr: 0, position: 'relative', height: '370px' }}>
        <Grid container sx={{ my: 1 }} sm={12}>
          <Grid item md sm={8}>
            <Typography variant="h6">{t('splitPayment.split')}</Typography>
          </Grid>
          <Grid item md sm={4}>
            <Typography sx={{ float: 'right', pr: 2 }} variant="h6">{splitPayDetails.totalSplitAmount ? `$${splitPayDetails.totalSplitAmount.toFixed(2)}` : '$0.00'}</Typography>
          </Grid>
        </Grid>
        <Divider flexItem />
        <Box sx={{ overflow: 'auto', mt: 0, height: '280px' }}>
          {splitPayDetails && splitPayDetails.splitPayments && splitPayDetails.splitPayments.length ? (
            splitPayDetails.splitPayments.map((pay, payIndex) => (
              <React.Fragment key={payIndex}>
                {pay.payments && pay.payments.map((cust, custIndex) => (
                  cust.transId ? (
                    <Grid container md={12} sm={12} sx={{ mt: 3 }} key={cust.transId}>
                      <Grid item md={1}>
                        {cust.status ? <PaidIcon color="primary" /> : <WarningRoundedIcon color="error" />}
                      </Grid>
                      <Grid item md={7} sm={7}>
                        <Typography color="textPrimary" sx={{ fontSize: '17px', textAlign: 'left', fontWeight: 600 }}>
                          {cust.customerDetails && cust.customerDetails.name ? cust.customerDetails.name : 'Name Not Available'}
                        </Typography>
                      </Grid>
                      <Grid item md={4} sm={4}>
                        <Typography color={cust.paymentStatus === 2 ? '#8BCD50' : '#ffb2b2'} sx={{ fontSize: '17px', textAlign: 'right', fontWeight: 600, mr: 2 }}>
                          {cust.splitAmt ? `$${cust.splitAmt.toFixed(2)}` : '$0.00'}
                        </Typography>
                      </Grid>
                      <Grid item md={1} sm={1}></Grid>
                      <Grid item md={7} sm={7}>
                        <Typography color="textSecondary" variant="body2">
                          {cust.customerDetails && cust.customerDetails.email ? cust.customerDetails.email : 'Email Not Available'}
                        </Typography>
                      </Grid>
                      <Grid item md={4} sm={4}>
                        <Typography color="textSecondary" variant="body2" sx={{ textAlign: 'right', mr: 2 }}>
                          {cust.tip ? `(Tip $${cust.tip.toFixed(2)})` : null}
                        </Typography>
                      </Grid>
                      <Grid item md={1} sm={1}></Grid>
                      <Grid item md={7} sm={7}>
                        <Typography color="textSecondary" variant="body2">
                          {cust.customerDetails && cust.customerDetails.phone ? cust.customerDetails.phone : 'Phone Not Available'}
                        </Typography>
                      </Grid>
                    </Grid>
                  ) : null
                ))}
              </React.Fragment>
            ))
          ) : (
            <Typography variant="body2">No split payments available</Typography>
          )}
        </Box>
      </Box>
    </>
  );
};

export default SplitDetail;