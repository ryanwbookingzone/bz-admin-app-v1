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
  Button,
  Typography,
  Grid
} from '@material-ui/core';
import PencilIcon from 'src/icons/PencilAlt'
import { Asf } from 'src/services';
import useSettings from 'src/hooks/useSettings';

interface AddonItemTableListProps {
  details: any;
  outletId: string;
  handleItemDetails: any;
  handleDialogOpen: any;
  handleFormDialog: any;
  handleItemList: any;
  planList: any;
  itemList: any;
  getDealItemList: any;
  isLoading: boolean;
}

const ItemDealView: FC<AddonItemTableListProps> = (props: AddonItemTableListProps) => {
  const { settings } = useSettings();
  const { handleItemDetails, handleDialogOpen, handleFormDialog, handleItemList, planList, itemList, getDealItemList, isLoading } = props;
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);

  useEffect(() => {
    setSelectedTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    getDealItemList();
  }, []);

  const showItems = (id) => {
    let tempList = [];
    if (itemList && itemList.length) {
      const index = itemList.findIndex((ind) => ind.planId === id);
      if (index !== -1) {
        tempList = itemList[index].planItems;
      }
    }
    let items = [];
    if (tempList && tempList.length) {
      for (let i = 0; i <= (tempList.length - 1); i++) {
        items.push(
          <Box sx={{ mb: 1, mt: '16px', width: '180px',display: 'inline-block', mx: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1 }}>
            <Grid container spacing={1} md={12}>
              <Grid item md>
                <Typography
                  sx={{ mt: 1 }}
                  variant="body2"
                  color="textPrimary"
                >
                  Item: {tempList[i].itemName}
                </Typography>
              </Grid>
              <Grid item md>
                <Typography
                  sx={{ mt: 1 }}
                  variant="body2"
                  color="textPrimary"
                >
                  Priority: {tempList[i].priority}
                </Typography>
              </Grid>
            </Grid>
            <Grid item container md={12}>
              <Grid item md>
                <Typography
                  sx={{ mt: 1 }}
                  variant="body2"
                  color="textPrimary"
                >
                  BP: ${tempList[i].basePrice}
                </Typography>
              </Grid>
              <Grid item md>
                <Typography
                  sx={{ mt: 1 }}
                  variant="body2"
                  color="textPrimary"
                >
                  DP: ${tempList[i].price}
                </Typography>
              </Grid>
            </Grid>
            {tempList[i].timeInAdv !== undefined && tempList[i].timeInAdv !== '' ? <Grid item container md={12}>
              <Grid item md>
                <Typography
                  sx={{ mt: 1 }}
                  variant="body2"
                  color="textPrimary"
                >
                  Time In Adv(hrs): {tempList[i].timeInAdv}
                </Typography>
              </Grid>
            </Grid> : null}
          </Box>
          // <Button>{tempList[i].itemName}</Button>
        )
      };
    }
    return items;
  };

  const handleEditItem = (item) => {
    handleFormDialog('deal');
    handleItemDetails(item, itemList);
    handleItemList(itemList);
    handleDialogOpen(true);
  };

  return (
    <Table width="700">
      <TableHead>
        <TableRow>
          <TableCell>
            Deal
          </TableCell>
          <TableCell width="70%">
            items Added under this Deal
          </TableCell>
          <TableCell>
            <Typography  sx={{ float: 'right', fontWeight: '500', fontSize: '0.875rem', textAlign: 'center' }}>Action</Typography>
          </TableCell>
        </TableRow>
      </TableHead>
      {planList && planList.map((item, index) => {
        const e = 'working';
        console.log(e);
        return (
          <TableBody>
            <TableRow hover>
              <TableCell>
                {item.planName}
              </TableCell>
              <TableCell width="70%">
                {showItems(item.planId)}
              </TableCell>
              <TableCell>
                <IconButton
                  onClick={() => handleEditItem(item)}
                  sx={{ float: 'right' }}
                >
                  <PencilIcon fontSize="medium" />
                </IconButton>
              </TableCell>
            </TableRow>
          </TableBody>
        );
      })}
    </Table>
  );
};

export default ItemDealView;