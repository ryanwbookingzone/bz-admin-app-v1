import React, { useState, useEffect, useRef } from 'react';
import type { FC, ChangeEvent } from 'react';
import { useSnackbar } from 'notistack';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Switch,
  FormControlLabel,
  IconButton,
  Box,
  Avatar,
  Skeleton,
  Typography,
  Grid,
  Divider
} from '@material-ui/core';
import PencilIcon from 'src/icons/PencilAlt';
import TrashIcon from 'src/icons/Trash';
import RefreshIcon from '@material-ui/icons/Refresh';
import AutoDeleteIcon from '@material-ui/icons/AutoDelete';
import { useTranslation } from 'react-i18next';
import useSettings from 'src/hooks/useSettings';
import { Utils } from 'src/services/Utils';
import Label from 'src/components/Label';
import { Asf } from 'src/services';

interface DealTagTableListProps {
  getDealTagList: any;
  planList: any;
  details: any;
  outletId: string;
  handleItemDetails?: any;
  handleDialogOpen?: any;
  isLoading?: boolean;
  handleUpdateItem?: any;
  getAddonList?: any;
  handleLoader?: any;
}

const tableHeader = [
  { key: 'Tag', value: 'tag' },
  { key: 'Priority', value: 'priority' },
  { key: 'Deals', value: 'deal' },
  { key: 'Status', value: 'status' },
  { key: 'Flip UI', value: 'flip' },
  { key: 'Action', value: 'action' }
];

const DealTagTableList: FC<DealTagTableListProps> = (props: DealTagTableListProps) => {
  const { settings } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const { planList, details, outletId, handleItemDetails, handleDialogOpen, isLoading, handleLoader, getDealTagList } = props;
  const [dealTagList, setDealTagList] = useState<any>();
  const [isDeleteLoading, setIsDeleteLoading] = useState<string>('');
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);

  useEffect(() => {
    setSelectedTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    if (details) {
      // setDealTagList(details);

      // get updated plan name
      handleLoader(true);
      let list: any = JSON.parse(JSON.stringify(details));
      list.map((tag) => {
        for (let i = 0; i < tag.planList.length; i++) {
          const planData = planList.find((plan) => plan.value === tag.planList[i].planId);
          if (planData && planData.title !== tag.planList[i].planName) {
            tag.planList[i].planName = planData.title;
          }
        }
      });
      handleLoader(false);
      setDealTagList(list);
    } else {
      setDealTagList(undefined);
    }
  }, [details, planList]);

  const handleEditItem = (item) => {
    handleItemDetails(item);
    handleDialogOpen(true);
  };

  const showPlans = (tempList) => {
    let items = [];
    if (tempList && tempList.length) {
      for (let i = 0; i <= (tempList.length - 1); i++) {
        items.push(
          <Box sx={{ mb: 1, mt: '16px', minWidth: '120px', display: 'inline-block', mr: 1, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1 }}>
            <Grid container spacing={1}>
              <Grid item>
                <Typography
                  sx={{ mt: 1 }}
                  variant="body2"
                  color="textPrimary"
                >
                  {tempList[i].planName}
                </Typography>
              </Grid>
              <Grid item>
                <Box sx={{ minWidth: '30px', display: 'inline-block', color: 'white', backgroundColor: selectedTheme && (selectedTheme === 'NATURE') ? '#01AB56' : '#688EFF', textAlign: 'center', borderRadius: '8px', p: 1 }}>
                  {tempList[i].priority}
                </Box>
              </Grid>
            </Grid>
          </Box>
        )
      };
    }
    return items;
  };

  const handleDeleteAssociation = async (tag) => {
    setIsDeleteLoading(tag.tagId);
    try {
      const response = await Asf.user.deleteDealTagAssociation(tag.outletId, tag.tagId);
      console.log(response);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      getDealTagList();
    } catch (error) {
      console.log(error);
    }
    setIsDeleteLoading('');
  };

  return (
    <>
      {isLoading ?
        <Skeleton variant="rectangular" width="100%" height={150} sx={{ mt: '80px' }} />
        :
        <>
          {dealTagList?.length ? (
            <Table width="700">
              <TableHead>
                <TableRow>
                  {tableHeader.map((item) => (
                    <TableCell>
                      {item.key}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              {dealTagList && dealTagList.map((item, index) => {
                const e = 'working';
                console.log(e);
                return (
                  <TableBody>
                    <TableRow hover>
                      <TableCell>
                        {item.tagName}
                      </TableCell>
                      <TableCell>
                        {item.priority}
                      </TableCell>
                      <TableCell>
                        {showPlans(item.planList)}
                      </TableCell>
                      <TableCell>
                        <Label color={Utils.getBoolean(item.status) ? 'success' : 'error'}>
                          {Utils.getBoolean(item.status) ? 'Active' : 'InActive'}
                        </Label>
                      </TableCell>
                      <TableCell>
                        <Label color={Utils.getBoolean(item.flipUI) ? 'success' : 'error'}>
                          {Utils.getBoolean(item.flipUI) ? 'Enabled' : 'Disabled'}
                        </Label>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          onClick={() => handleEditItem(item)}
                        >
                          <PencilIcon fontSize="small" />
                        </IconButton>
                        {isDeleteLoading === item.tagId ?
                          <IconButton
                            onClick={() => handleEditItem(item)}
                          >
                            <RefreshIcon className="refresh-start" fontSize="small" />
                          </IconButton>
                          :
                          <IconButton
                            onClick={() => handleDeleteAssociation(item)}
                            color="secondary"
                          >
                            <TrashIcon fontSize="small" />
                          </IconButton>
                        }
                      </TableCell>
                    </TableRow>
                  </TableBody>
                );
              })}
            </Table>
          ) :
            <Typography variant="h6" color="textSecondary" sx={{ m: 2 }}>{t('noDealTagText')}</Typography>}
        </>}
    </>
  );
};

export default DealTagTableList;

function enqueueSnackbar(arg0: any, arg1: { anchorOrigin: { horizontal: string; vertical: string; }; variant: string; }) {
  throw new Error('Function not implemented.');
}
