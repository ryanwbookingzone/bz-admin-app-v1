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
  Typography
} from '@material-ui/core';
import PencilIcon from 'src/icons/PencilAlt';
import DeleteIcon from '@material-ui/icons/Delete';
import RestoreIcon from '@material-ui/icons/RestoreFromTrash';
import { addOnStatusType } from 'src/constants';

interface AddonItemTableListProps {
  details: any;
  outletId: string;
  handleItemDetails?: any;
  handleDialogOpen?: any;
  handleFormDialog?: any;
  isLoading?: boolean;
  handleUpdateItem?: any;
  getAddonList?: any;
  currentTab?: string;
  deleteAddonItem: any;
}

const tableHeader = [
  { key: 'Image', value: 'imageUrl' },
  { key: 'Item', value: 'itemName' },
  { key: 'Tag', value: 'tag' },
  { key: 'Price', value: 'price' },
  { key: 'Tax $', value: 'taxFlat' },
  { key: 'Tax %', value: 'taxPer' },
  { key: 'Time Frame', value: 'timeFrame' },
  { key: 'Quantity in Stock', value: 'stock' },
  { key: 'Quantity Available', value: 'available' },
  { key: 'Description', value: 'description' },
  { key: 'Enable for all plan', value: 'enableForAllPlan' },
  { key: 'Enable', value: 'enable' },
  { key: 'Edit', value: 'edit' },
  { key: 'Delete', value: 'delete' }
];

const AddonItemTableList: FC<AddonItemTableListProps> = (props: AddonItemTableListProps) => {
  const { details, outletId, handleItemDetails, handleDialogOpen, handleFormDialog, isLoading, handleUpdateItem, deleteAddonItem, currentTab } = props;
  const [addonList, setAddonList] = useState<any>();
  const [itemStatus, setItemStatus] = useState<any>([]);
  const [forAllPlanStatus, setForAllPlanStatus] = useState<any>([]);

  useEffect(() => {
    if (details) {
      setAddonList(details);

      // get item status enable/disable
      let status = [], forAllStatus = [];
      for (let i = 0; i < details.length; i++) {
        if (details[i].enable) {
          status.push(details[i].itemId);
        }
        if (details[i].enableForAllPlan) {
          forAllStatus.push(details[i].itemId);
        }
      }
      setItemStatus(status);
      setForAllPlanStatus(forAllStatus);
    }
  }, [details]);

  // useEffect(() => {
  //   getAddonList();
  // }, [currentTab]);

  const getImage = (product) => {
    return (
      <Box
        sx={{
          alignItems: 'center',
          backgroundColor: 'white',
          display: 'flex',
          height: 100,
          justifyContent: 'center',
          overflow: 'hidden',
          width: 100,
          '& img': {
            height: 'auto',
            width: '100%'
          }
        }}
        boxShadow={2}
        borderRadius={1}
      >
        <Avatar
          variant="rounded"
          sx={{ width: '100px', height: '100px', backgroundColor: 'white' }}
        >
          <img
            src={product.imageUrl}
            alt="Product"
          />
        </Avatar>
      </Box>
    )
  }

  const handleEditItem = (item) => {
    handleFormDialog('item');
    handleItemDetails(item);
    handleDialogOpen(true);
  };

  const handleSwitchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selItems = JSON.parse(JSON.stringify(itemStatus));
    if (selItems && selItems.length) {
      const index = selItems.findIndex((id) => id === event.target.name);
      if (index === -1) {
        selItems.push(event.target.name);
      } else {
        selItems.splice(index, 1);
      }
    } else {
      selItems.push(event.target.name);
    }
    setItemStatus(selItems);
    const item = addonList.find((itm) => itm.itemId === event.target.name);
    handleUpdateItem(item, event.target.checked, addOnStatusType.itemStatus);
  };

  const handleForAllSwitchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selItems = JSON.parse(JSON.stringify(forAllPlanStatus));
    if (selItems && selItems.length) {
      const index = selItems.findIndex((id) => id === event.target.name);
      if (index === -1) {
        selItems.push(event.target.name);
      } else {
        selItems.splice(index, 1);
      }
    } else {
      selItems.push(event.target.name);
    }
    setForAllPlanStatus(selItems);
    const item = addonList.find((itm) => itm.itemId === event.target.name);
    handleUpdateItem(item, event.target.checked, addOnStatusType.forAllPlanStatus);
  };

  return (
    <>
      {isLoading ?
        <Skeleton variant="rectangular" width="100%" height={150} sx={{ mt: '80px' }} />
        :
        <Table width="700">
          {addonList && addonList.length ? <TableHead>
            <TableRow>
              {tableHeader.map((item) => (
                <TableCell>
                  {item.key === 'Delete' && currentTab === 'deletedItem' ? 'Restore' : item.key}
                </TableCell>
              ))}
            </TableRow>
          </TableHead> : <Typography variant="h6" color="textSecondary" sx={{ m: 2 }}>No Items Available</Typography>}
          {addonList && addonList.map((item, index) => {
            const e = 'working';
            console.log(e);
            return (
              <TableBody>
                <TableRow hover>
                  <TableCell
                    variant="head"
                  >
                    {getImage(item)}
                  </TableCell>
                  <TableCell>
                    {item.itemName}
                  </TableCell>
                  <TableCell>
                    {item && item.tags && item.tags.map((tag, i) => `${tag.tagName}${item.tags.length > 1 ? item.tags.length === (i - 1) ? '' : ', ' : ''}`)}
                  </TableCell>
                  <TableCell>
                    {item.basePrice}
                  </TableCell>
                  <TableCell>
                    {item.taxFlat ? `${item.currencySymbol ? item.currencySymbol : '$'} ${item.taxFlat}` : 'NA'}
                  </TableCell>
                  <TableCell>
                    {item.taxPer ? `${item.taxPer}%` : 'NA'}
                  </TableCell>
                  <TableCell>
                    {item.timeFrame}
                  </TableCell>
                  <TableCell>
                    {item.stock}
                  </TableCell>
                  <TableCell>
                    {item.available ? item.available : 0}
                  </TableCell>
                  <TableCell>
                    {item.description ? item.description : 'NA'}
                  </TableCell>
                  <TableCell>
                    <Switch
                      color="primary"
                      name={item.itemId}
                      onChange={handleForAllSwitchChange}
                      checked={forAllPlanStatus && forAllPlanStatus.includes(item.itemId)}
                      // checked={item.enable}
                    />
                  </TableCell>
                  <TableCell>
                    <Switch
                      color="primary"
                      name={item.itemId}
                      onChange={handleSwitchChange}
                      checked={itemStatus && itemStatus.includes(item.itemId)}
                      // checked={item.enable}
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      sx={{
                        justifyContent: "center",
                        alignItems: "center"
                      }}
                      onClick={() => handleEditItem(item)}
                    >
                      <PencilIcon fontSize="medium" />
                    </IconButton>
                  </TableCell>
                  <TableCell>
                    <IconButton
                      sx={{
                        justifyContent: "center",
                        alignItems: "center"
                      }}
                      onClick={() => deleteAddonItem(item)}
                    >
                      {item.isDeleted ? <RestoreIcon /> : <DeleteIcon color="error" />}
                    </IconButton>
                  </TableCell>
                </TableRow>
              </TableBody>
            );
          })}
        </Table>
      }
    </>
  );
};

export default AddonItemTableList;