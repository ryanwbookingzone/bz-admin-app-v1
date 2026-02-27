import React, { useEffect, useState } from 'react';
import { Box, Button, Grid, Tooltip, Typography } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import useSettings from "src/hooks/useSettings";
import WarningIcon from '@material-ui/icons/Error';
import ResetIcon from '@material-ui/icons/Refresh';
import SyncIcon from '@material-ui/icons/Sync';
import LinkIcon from '@material-ui/icons/AddLink';
import { Utils } from 'src/services/Utils';
import { Accounting, AccountingItems, AddonDetail, ITEMS, PlanDetail, accountingItemJson, accountingJson } from 'src/types/accounting';

interface AccountingActionsProps {
  accountDetails?: Accounting;
  details: PlanDetail | AddonDetail;
  schedules?: any;
  addonData?: any;
  type: "ADDON" | "BUYNOW";
  handleShowUpdate: any;
  updateInitialValues: any;
  getSchedule?: any;
}

const AccountingActions = (props: AccountingActionsProps) => {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { accountDetails, details, schedules, type, addonData, handleShowUpdate, updateInitialValues, getSchedule } = props;
  const { planName, planId, outletId, businessId, addonId, addonName } = details;
  const [newUpdate, setNewUpdate] = useState<boolean>(false);
  const [isResetData, setResetData] = useState<boolean>(false);
  const [showUpdateMsg, setShowUpdateMsg] = useState<boolean>(false);
  const [hasSchedulesToAssociate, setSchedulesToAssociate] = useState<boolean>(false);
  const [scheduleIndices, setScheduleIndices] = useState<any>([]);
  const [updatedPlanDetails, setUpdatedPlanDetails] = useState<any>({});
  console.log("hasSchedulesToAssociate", hasSchedulesToAssociate);
  console.log("scheduleIndices", scheduleIndices);

  useEffect(() => {
    // update accounting flow
    if (accountDetails && accountDetails.accountingId) {
      updateInitialValues(accountDetails);
      checkForNewUpdates();
    }
    // create accounting on plan create flow
    else if (accountDetails && Object.keys(accountDetails).length && !accountDetails.accountingId) {
      if (type === 'ADDON') {
        if (accountDetails.items[0].item === addonName) {
          updateInitialValues(accountDetails);
        } else {
          const tempAccounting = Utils.copy(accountDetails);
          tempAccounting.items.map((itm) => {
            itm.item = addonName;
          })
          updateInitialValues(tempAccounting);
        }
      } else {
        updateInitialValues(accountDetails);
      }

    }
    // create accounting flow
    else {
      handleInitialValues();
    }

    // check if accountingDataSet is not created in a plan, then fetch each schedule data to create the accountingDataSet and update accounting details
    if (schedules && schedules.length && schedules.length > 1) {
      const schedulesForAssociation = [];
      schedules.map((sch: any, schIndex) => {
        if (!sch.accountingDataSet || (sch.accountingDataSet && sch.accountingDataSet.length === 0)) {
          schedulesForAssociation.push(schIndex);
        }
      });
      if (schedulesForAssociation.length) {
        setSchedulesToAssociate(true);
        setScheduleIndices(schedulesForAssociation);
      }
    }
    // check if accountingDataSet is not created in a plan, then fetch each schedule data to create the accountingDataSet and update accounting details
  }, [schedules]);

  const handleInitialValues = () => {
    let ini;
    // Case: Reset All if id not found on update accounting flow
    if (accountDetails && accountDetails.accountingId) {
      ini = Utils.copy(accountDetails);
      ini.items = [];
    }
    // Case: Accounting Create flow
    else {
      ini = Utils.copy(accountingJson);
      ini.outletId = outletId;
      ini.businessId = businessId;
    }

    if (type === "BUYNOW") {
      let customers = new Set();
      let saleItems = new Set();

      ini.planId = planId;

      // Set Plan Data
      schedules && schedules.length && schedules.forEach((sch: any) => {
        sch.accountingDataSet && sch.accountingDataSet.length && sch.accountingDataSet.forEach((accounts: any) => {
          const newId = accounts.name;
          if (!customers.has(newId)) {
            ini.items.push({ ...accountingItemJson, item: accounts.name, planName: planName, typeType: accounts.type, id: accounts.id });
            customers.add(newId);
          }
        });
      });

    } else if (type === "ADDON") {
      ini.addOnId = details.addonId;
      // Set Addon Item
      if (addonData && Object.keys(addonData).length) {
        ini.items.push({ ...accountingItemJson, item: addonName, planName: "ADDON", itemType: ITEMS.addon });
      }
    }

    updateInitialValues(ini);
  };

  const checkForNewUpdates = () => {
    let ini = Utils.copy(accountDetails);

    if (type === "BUYNOW") {
      let newData = new Set();
      let oldData = new Set();
      let newAccounting = [];
      let customers = new Set();
      let saleItems = new Set();

      // Check for id
      if (ini.items[0].id) {

        // Set existing accountDetails; oldData
        ini.items && ini.items.forEach((item) => {
          let setItem = JSON.stringify({ name: item.item, id: item.id });
          if (!oldData.has(setItem)) {
            oldData.add(setItem);
          }
        });

        // Set Plan Data
        schedules && schedules.length && schedules.forEach((sch: any) => {
          if (sch.accountingDataSet && sch.accountingDataSet.length) {
            sch.accountingDataSet.forEach((accounts: any) => {
              const newId = accounts.name;
              if (!customers.has(newId)) {
                let setItem = JSON.stringify({ name: accounts.name, id: accounts.id });
                newData.add(setItem);
                newAccounting.push({ id: accounts.id, name: accounts.name, type: accounts.type });
                customers.add(newId);
              }
            });
          }
        });

        // Set updated Plan Details
        setUpdatedPlanDetails(newAccounting);
        console.log(customers);
        console.log(saleItems);

        // Compare the Data
        if (oldData.size === newData.size) {
          oldData.forEach((item) => {
            if (!newData.has(item)) {
              setNewUpdate(true);
            }
          });
        } else {
          setNewUpdate(true);
        }
      } else {
        setResetData(true);
        setNewUpdate(true);
      }
    } else if (type === "ADDON") {
      let name = ini.items[0].item;
      if (name !== addonData.itemName) {
        setNewUpdate(true);
      }
    }
  };

  const handleNewUpdates = () => {
    let ini = Utils.copy(accountDetails);

    if (type === "BUYNOW") {
      // Reset Data
      if (isResetData) {
        handleInitialValues();
        setResetData(false);
      } else {
        let newAccounting = [];
        updatedPlanDetails.forEach((item: any) => {
          const index = ini.items.findIndex((itm) => itm.item === item.name);
          const items = ini.items.filter((itm) => itm.item === item.name);
          // Check if index is available
          if (index !== -1) {
            if (ini.items[index].item === item.name) {
              // newAccounting.push(...items);
              // to keep the id of each entry the latest as we receive from latest buy now values
              items.forEach((currentItem) => {
                currentItem.id = item.id;
                newAccounting.push(currentItem);
              });
            } else {
              items.forEach((filtered) => {
                newAccounting.push({ ...filtered, item: item.name, id: item.id });
              })
            }
          } else {
            newAccounting.push({ ...accountingItemJson, item: item.name, planName: planName, itemType: item.type, id: item.id });
          }
        })

        updateInitialValues({ ...ini, items: newAccounting });
      }
    } else if (type === "ADDON") {
      let name = addonData.itemName;
      ini.items.map((item) => {
        item.item = name;
      });

      updateInitialValues(ini);
    }

    setNewUpdate(false);
    setShowUpdateMsg(true);
    handleShowUpdate(true);
  };

  return (
    <>
      {!hasSchedulesToAssociate && newUpdate &&
        <Box sx={{ mb: '32px', display: 'inline-block', mr: 3, backgroundColor: settings.theme === "LIGHT" ? 'rgba(246, 203, 194, 0.5)' : 'rgba(133, 70, 56, 0.5)', borderRadius: '8px', py: 2, px: 3 }}>
          <Grid container alignItems="center" spacing={3}>
            <Grid item>
              <WarningIcon color="error" sx={{ fontSize: 30 }} />
            </Grid>
            <Grid item>
              <Typography variant='body1' color="textPrimary">
                {!isResetData ? (type === "ADDON" ? t('accounting.addonUpdateTitle') : t('accounting.planUpdateTitle')) : t('accounting.resetTitle')}
              </Typography>
              <Typography variant='body1' color="textSecondary">
                {!isResetData ? (type === "ADDON" ? t('accounting.addonUpdateBody') : t('accounting.planUpdateBody')) : t('accounting.resetBody')}
              </Typography>
            </Grid>
            <Grid item>
              <Button
                variant="outlined"
                color="inherit"
                size="medium"
                type="button"
                onClick={() => handleNewUpdates()}
                startIcon={!isResetData ? <ResetIcon /> : <SyncIcon />}
              >
                {isResetData ? "Reset" : "Refresh"}
              </Button>
            </Grid>
          </Grid>
        </Box>
      }
      {hasSchedulesToAssociate &&
        <Box sx={{ mb: '32px', display: 'inline-block', mr: 3, backgroundColor: settings.theme === "LIGHT" ? 'rgba(246, 203, 194, 0.5)' : 'rgba(133, 70, 56, 0.5)', borderRadius: '8px', py: 2, px: 3 }}>
          <Grid container alignItems="center" spacing={3}>
            <Grid item>
              <WarningIcon color="error" sx={{ fontSize: 30 }} />
            </Grid>
            <Grid item>
              <Typography variant='body1' color="textPrimary">
                {t('accounting.scheduleAssociateTitle')}
              </Typography>
              <Typography variant='body1' color="textSecondary">
                {t('accounting.scheduleAssociateBody')}
              </Typography>
            </Grid>
            <Grid container sx={{ ml: 4, mt: 2 }}>
              {scheduleIndices && scheduleIndices.length > 0 && scheduleIndices.map((sch: any) => (
                <Grid item key={sch} sx={{ ml: 2 }}>
                  <Button
                    variant="outlined"
                    color="inherit"
                    size="medium"
                    type="button"
                    onClick={() => getSchedule(schedules[sch].scheduleId)}
                    startIcon={<LinkIcon />}
                  >
                    {`Link Schedule ${sch + 1}`}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Box>
      }
      {showUpdateMsg &&
        <Typography sx={{ fontStyle: "italic", mb: "32px" }} variant='body1' color="textSecondary">
          {t('accounting.updateMsg')}
        </Typography>
      }
      {hasSchedulesToAssociate &&
        <Typography sx={{ fontStyle: "italic", mb: "32px" }} variant='body1' color="textSecondary">
          {scheduleIndices.length ? t('accounting.scheduleUpdateWarningMsg') : t('accounting.scheduleUpdateSuccessMsg')}
        </Typography>
      }
    </>
  );
};

export default AccountingActions;
