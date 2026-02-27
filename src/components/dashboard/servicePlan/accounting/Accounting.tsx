import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'src/store';
import { useTranslation } from 'react-i18next';
import { useSnackbar } from 'notistack';
import { FormikProps } from 'formik';
import AccountingForm from './AccountingForm';
import { setAccountDetails } from 'src/slices/accounting';
import { Spinner, ConfirmDialogNew } from 'src/components/common';
import { LoadingButton } from '@material-ui/lab';
import { Asf } from 'src/services';
import AccountingDialog from 'src/components/common/AccountingDialog';
import { AddonDetail, PlanDetail } from 'src/types/accounting';

interface AccountingProps {
  schedule?: any;
  schedules?: any;
  planDetails: PlanDetail | AddonDetail;
  type: "ADDON" | "BUYNOW"
  addonData?: any;
  getSchedule?: any;
}

const Accounting = (props: AccountingProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { schedule, schedules, planDetails, type, addonData, getSchedule } = props;
  const { accountDetails } = useSelector((state) => state.acc);
  const { planId, outletId } = planDetails;
  const [isLoading, setLoading] = useState<boolean>(false);
  const [isFormVisible, setFormVisible] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleOpenDialog = () => {
    setFormVisible(true);
  };

  const handleCloseDialog = () => {
    setFormVisible(false);
    // if (planId) {
    //   getAccountingDetail();
    // }
  };

  return (
    <>
      <Spinner show={isLoading} />
      <AccountingDialog
        open={isFormVisible}
        handleClose={handleCloseDialog}
        title={`${type === "BUYNOW" ? planDetails.planName : planDetails.addonName} ${t('accounting.title')}`}
        fullscreen={true}
      >
        <AccountingForm
          accountDetails={accountDetails}
          schedule={schedule ? schedule : undefined}
          schedules={schedules ? schedules : undefined}
          addonData={addonData ? addonData : undefined}
          details={planDetails}
          handleForm={(value) => setFormVisible(value)}
          type={type}
          getSchedule={getSchedule}
        />
      </AccountingDialog>
      <LoadingButton
        color="primary"
        disabled={isSubmitting}
        size="medium"
        type="button"
        variant="outlined"
        pending={isLoading}
        onClick={handleOpenDialog}
        sx={{ m: 2 }}
      >
        {t('accounting.title')}
      </LoadingButton>
    </>
  );
};

export default Accounting;
