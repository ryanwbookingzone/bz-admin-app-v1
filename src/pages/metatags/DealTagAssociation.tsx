import React, { useState, useEffect, useRef } from 'react';
import type { FC, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  Box,
  Button,
  Card,
  Divider
} from '@material-ui/core';
import { FormDialog } from 'src/components/common/FormDialog';
import { useTranslation } from 'react-i18next';
import { Asf } from 'src/services';
import DealTagTableList from './DealTagTableList';
import DealTagAssociationForm from './DealTagAssociationForm';

interface DealTagAssociationProps {
  details: any;
  outletId: string;
  businessId: string
}

const DealTagAssociation: FC<DealTagAssociationProps> = (props: DealTagAssociationProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const formRef = useRef(null);
  const { details, outletId, businessId } = props;
  const [dealTagList, setDealTagList] = useState<any>();
  const [openFormDialog, setOpenFormDialog] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [itemDetails, setItemDetails] = useState<any>();
  const [tagList, setTagList] = useState<any>();
  const [planList, setPlanList] = useState<any>([]);

  useEffect(() => {
    if (details && details.length) {
      setDealTagList(details);
    }
    getDealTagList();
    getServiceList();
    getTagList();
  }, []);

  useEffect(() => {
    console.log('addon');
  }, [dealTagList]);

  const handleAddItem = () => {
    setItemDetails(undefined);
    setOpenFormDialog(true);
  };

  // const updateAddonItem = async (item, enable): Promise<void> => {
  //   // setIsLoading(true);
  //   try {
  //     const res = await Asf.user.updateAddonItem({ ...item, enable: enable }, outletId, item.itemId);
  //     setDealTagList(res.dealTagList);
  //   } catch (error) {
  //     console.log('Error', error);
  //   }
  //   // setIsLoading(false);
  // };

  const getDealTagList = async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getDealTagList(businessId, outletId);
      // setPlanList(response.serviceItems);
      if (response.status && response.status === 404) {
        setDealTagList(undefined);
      } else {
        setDealTagList(response.tagDealsDetails);
      }
    } catch (error) {
      console.log('Error', error);
      setDealTagList(undefined);
    }
    setIsLoading(false);
  };

  const getTagList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getTagList(businessId, true);
      setTagList(response.tagList);
    } catch (error) { 
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const getServiceList = async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getOutletServiceList(outletId);
      console.log('ServiceList', response.services);
      const index = response.services.findIndex((ind) => ind.serviceId === 'BOWLING');
      getPlanList(response.services[index]);
    } catch (error) {
      console.log('Error', error);
      setIsLoading(false);
    }
  };

  const getPlanList = async (serviceDetail) => {
    try {
      const response = await Asf.user.getServicePlanList(serviceDetail.outletId, serviceDetail.serviceId, serviceDetail.id, 'BUY_NOW', '', '', '', '');
      let newList = [];
      response.serviceItems.forEach((item) => {
        newList.push({
          title: item.title,
          value: item.id
        })
      })
      setPlanList(newList);
      setIsLoading(false);
      console.log('planList = ', response.serviceItems);
    } catch (error) {
      console.log('Error', error);
      setIsLoading(false);
    }
  };

  return (
    <>
      <FormDialog
        open={openFormDialog}
        type="confirm"
        title={t('metatag.associationTitle')}
        handleClose={() => {
          setOpenFormDialog(false)
          getDealTagList();
        }}
      >
        <DealTagAssociationForm
          outletId={outletId}
          tagList={tagList}
          planList={planList}
          dealTagList={dealTagList}
          itemDetails={itemDetails}
          onClose={() => {
            setOpenFormDialog(false)
            getDealTagList();
          }}
        />
      </FormDialog>
      <Card
        sx={{ p: 2 }}
      >
        <Box
          sx={{
            float: 'right',
            mr: 2,
            my: 0
          }}
        >
          <Button
            color="primary"
            size="medium"
            type="button"
            variant="contained"
            onClick={handleAddItem}
          >
            {t('button.add')} Deal Tag
          </Button>
        </Box>
        <Divider sx={{ mt: 6 }} flexItem />
        <Box>
          <DealTagTableList getDealTagList={getDealTagList} details={dealTagList} planList={planList} outletId={outletId} handleItemDetails={(item) => setItemDetails(item)} handleDialogOpen={(state) => setOpenFormDialog(state)} isLoading={isLoading} handleLoader={(state) => setIsLoading(state)} />
        </Box>
      </Card>
    </>
  );
};

export default DealTagAssociation;