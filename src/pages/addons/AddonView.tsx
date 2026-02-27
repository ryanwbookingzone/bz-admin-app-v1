import React, { useState, useEffect, useRef } from 'react';
import type { FC, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'src/store';
import { useSnackbar } from 'notistack';
import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  FormHelperText,
  Grid,
  Divider,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
  Switch,
  FormControlLabel,
  IconButton
} from '@material-ui/core';
import { FormDialog } from 'src/components/common/FormDialog';
import AddonForm from './AddonForm';
import AddonItemTableList from './AddonItemTableList';
import { Asf } from 'src/services';
import ItemDealView from './ItemDealView';
import AddDealItemForm from './AddDealItemForm';
import { addOnStatusType } from 'src/constants';
import { setAccountDetails } from 'src/slices/accounting';

interface AddonViewProps {
  details: any;
  outletId: string;
  businessId: string
}

const tabs = [
  { label: 'Items', value: 'item' },
  { label: 'Add Item on Deal', value: 'deal' },
  { label: 'Deleted Items', value: 'deletedItem' }
];

const AddonView: FC<AddonViewProps> = (props: AddonViewProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const formRef = useRef(null);
  const dispatch = useDispatch();
  const { details, outletId, businessId } = props;
  const [addonList, setAddonList] = useState<any>();
  const [openFormDialog, setOpenFormDialog] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<string>('item');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [itemDetails, setItemDetails] = useState<any>();
  const [formType, setFormType] = useState<string>('item');
  const [addonItemList, setAddonItemList] = useState<any>();
  const [planList, setPlanList] = useState<any>();
  const [dealItemList, setDealItemList] = useState<any>();
  const [tagList, setTagList] = useState<any>();

  useEffect(() => {
    if (details && details.length) {
      setAddonList(details);
    }
    getAddonTagList();
  }, []);

  useEffect(() => {
    console.log('addon');
  }, [addonList]);

  const handleCloseDialog = () => {
    setOpenFormDialog(false)
    dispatch(setAccountDetails({}))
    getDealItemList();
  }

  const handleTabsChange = (event: ChangeEvent<{}>, value: string): void => {
    setCurrentTab(value);
    if (currentTab !== value) {
      getAddonList(value);
    }
  };

  const handleAddItem = () => {
    setItemDetails(undefined);
    setFormType('item');
    setOpenFormDialog(true);
  };

  const updateAddonItem = async (item, enable, statusType): Promise<void> => {
    // setIsLoading(true);
    try {
      let res;
      if (statusType === addOnStatusType.itemStatus) {
        res = await Asf.user.updateAddonItem({ ...item, enable: enable }, outletId, item.itemId);
      } else if (statusType === addOnStatusType.forAllPlanStatus) {
        res = await Asf.user.updateAddonItem({ ...item, enableForAllPlan: enable }, outletId, item.itemId);
      }
      setAddonList(res.addonList);
      getAddonList();
    } catch (error) {
      console.log('Error', error);
    }
    // setIsLoading(false);
  };

  const deleteAddonItem = async (item): Promise<void> => {
    // setIsLoading(true);
    try {
      let shouldDelete = item.isDeleted ? false : true;
      let res = await Asf.user.disableAddonItem({ outletId: outletId, id: item.itemId, isDeleted: shouldDelete });
      getAddonList();
    } catch (error) {
      console.log('Error', error);
    }
    // setIsLoading(false);
  };

  const getAddonTagList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getTagList(businessId, true);
      setTagList(response.tagList);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const getAddonList = async (selectedTab?: string): Promise<void> => {
    setIsLoading(true);
    try {
      // make api call
      const res = await Asf.user.getAddonItemList(outletId, selectedTab ? selectedTab : currentTab);
      setAddonList(res.addonList);
    } catch (error) {
      setAddonList([]);
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const getDealItemList = async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getDealAddonList(outletId);
      // setPlanList(response.serviceItems);
      setPlanList(response.planList);
      setDealItemList(response.itemDealList);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  return (
    <>
      <FormDialog
        open={openFormDialog}
        type="confirm"
        title="Add Item"
        handleClose={() => {handleCloseDialog()}}
      >
        {formType === 'item' ?
          <AddonForm
            outletId={outletId}
            details={itemDetails}
            onClose={() => setOpenFormDialog(false)}
            getAddonList={getAddonList}
            tags={tagList}
          />
          :
          <AddDealItemForm
            outletId={outletId}
            addonList={addonList}
            planDetails={itemDetails}
            onClose={() => setOpenFormDialog(false)}
            getAddonList={getDealItemList}
            dealItemList={dealItemList}
            isDragDisabled={false}
          />}
      </FormDialog>
      <Card
        sx={{ p: 2 }}
      >
        <Tabs
          indicatorColor="primary"
          onChange={handleTabsChange}
          scrollButtons="auto"
          textColor="primary"
          value={currentTab}
          variant="scrollable"
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.value}
              label={tab.label}
              value={tab.value}
            />
          ))}
        </Tabs>
        <Divider variant='middle' />
        {currentTab === 'item' ?
          <Box
            sx={{
              float: 'right',
              m: 2
            }}
          >
            <Button
              color="primary"
              size="medium"
              type="button"
              variant="contained"
              onClick={handleAddItem}
            >
              Add Item
            </Button>
          </Box>
          : null}
        <Box>
          {currentTab === 'item' && <AddonItemTableList details={addonList} outletId={outletId} getAddonList={getAddonList} handleItemDetails={(item) => setItemDetails(item)} handleDialogOpen={(state) => setOpenFormDialog(state)} handleFormDialog={(value) => setFormType(value)} isLoading={isLoading} handleUpdateItem={(item, enable, statusType) => updateAddonItem(item, enable, statusType)} currentTab={currentTab} deleteAddonItem={deleteAddonItem}/>}
          {currentTab === 'deal' && <ItemDealView {...props} handleItemDetails={(item) => setItemDetails(item)} handleDialogOpen={(state) => setOpenFormDialog(state)} handleFormDialog={(value) => setFormType(value)} handleItemList={(value) => setAddonItemList(value)} planList={planList} itemList={dealItemList} getDealItemList={getDealItemList} isLoading={isLoading} />}
          {currentTab === 'deletedItem' && <AddonItemTableList details={addonList} outletId={outletId} getAddonList={getAddonList} handleItemDetails={(item) => setItemDetails(item)} handleDialogOpen={(state) => setOpenFormDialog(state)} handleFormDialog={(value) => setFormType(value)} isLoading={isLoading} handleUpdateItem={(item, enable, statusType) => updateAddonItem(item, enable, statusType)} currentTab={currentTab} deleteAddonItem={deleteAddonItem}/>}
        </Box>
      </Card>
    </>
  );
};

export default AddonView;