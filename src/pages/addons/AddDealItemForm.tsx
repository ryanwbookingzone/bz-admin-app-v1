import React, { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { Formik, useFormikContext } from 'formik';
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
  TextField,
  Typography,
  Divider,
  Checkbox,
  FormControlLabel
} from '@material-ui/core';
import { LoadingButton } from '@material-ui/lab';
import useAuth from 'src/hooks/useAuth';
import { addonItemJson } from 'src/utils/ServicesJson';
import { Asf } from 'src/services';
import { values } from 'lodash';
import { useDrop, useDrag } from 'react-dnd';
import update from 'immutability-helper';

interface AddonFormProps {
  planDetails: any;
  outletId: string;
  onClose: any;
  getAddonList?: any;
  addonList?: any;
  dealItemList?: any;
  isDragDisabled?: boolean;
}

const DragItem = ({ item, i, isDragDisabled, selectedItems, handlePriceChange, handlePriorityChange, priorityOptions, handleTimeInAdvChange, handleItemStatus, setItemList, itemList }) => {
  const ref = useRef(null);

  const [{ handlerId }, drop] = useDrop({
    accept: "list",
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      }
    },
    hover(item: any, monitor) {
      if(isDragDisabled) {
        return;
      }
      if (!ref.current) {
        return
      }
      const dragIndex = item.index
      const hoverIndex = i;
      if (dragIndex === hoverIndex) {
        return
      }
      const hoverBoundingRect = ref.current?.getBoundingClientRect()
      const hoverMiddleY =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2
      const clientOffset = monitor.getClientOffset()
      const hoverClientY = clientOffset.y - hoverBoundingRect.top
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return
      }
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return
      }
      const items = [ ...itemList ];
      let updatedItemList = update(items, {
        $splice: [
          [dragIndex, 1],
          [hoverIndex, 0, items[dragIndex]],
        ],
      });
      let j = 0;
      updatedItemList = updatedItemList.map((itemDetails, i) => {
        console.log('itemDetails', itemDetails);
        let isPlanItem = selectedItems && selectedItems.findIndex((itm) => itm === itemDetails.itemId) !== -1;
        let abc = {
          ...itemDetails,
          priority: isPlanItem ? j + 1 : 0,
        }
        if (isPlanItem) {
          j = j + 1;
        }
        return abc;
      })
      console.log('updatedItemList', updatedItemList)
      setItemList(updatedItemList)
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: "list",
    item: () => {
      return { id: item.itemId, index: i }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  let style = !isDragDisabled ? { opacity: isDragging ? 0 : 1, cursor: 'move', } : {}

  if(!isDragDisabled) {
    drag(drop(ref));
  }

  return (
    <div ref={ref} style={style} data-handler-id={handlerId}>
      <Grid
        container
        spacing={2}
        md={12}
        sx={{ mb: 3 }}
      >
        <Grid
          item
          md={1}
        >
          <Checkbox
            sx={{ mt: '8px' }}
            onChange={(e) => handleItemStatus(e, item, i)}
            name="enable"
            color="primary"
            checked={selectedItems && selectedItems.findIndex((itm) => itm === item.itemId) !== -1}
          />
        </Grid>
        <Grid
          item
          md={2}
        >
          <TextField
            autoComplete="off"
            fullWidth
            label="Priority"
            name="itemName"
            onChange={(e) => handlePriorityChange(item, i, e.target.value)}
            value={item.priority}
            variant="outlined"
            select
            SelectProps={{ native: true }}
          >
            <option
              key={0}
              value={0}
            >
              Select
            </option>
            {priorityOptions.map((opt) => (
              <option
                key={opt.key}
                value={opt.value}
              >
                {opt.key}
              </option>
            ))}
          </TextField>
        </Grid>
        <Grid
          item
          md={2}
        >
          <TextField
            autoComplete="off"
            fullWidth
            label="Time (hrs)"
            name="timeInAdv"
            onChange={(e) => handleTimeInAdvChange(item, i, e.target.value)}
            value={item.timeInAdv ? item.timeInAdv : ''}
            variant="outlined"
          />
        </Grid>
        <Grid
          item
          md={2}
        >
          <Typography sx={{ textAlign: 'center', mt: '15px' }} color="textPrimary" variant="body1">{item.itemName}</Typography>
        </Grid>
        <Grid
          item
          md={2}
        >
          <Typography sx={{ textAlign: 'center', mt: '15px' }} color="textPrimary" variant="body1">$ {item.basePrice}</Typography>
        </Grid>
        <Grid
          item
          md={3}
        >
          <TextField
            autoComplete="off"
            fullWidth
            label="Price"
            name="price"
            onChange={(e) => handlePriceChange(item, i, e.target.value)}
            value={item.price}
            variant="outlined"
          />
        </Grid>
      </Grid>
    </div>
  )
}

const AddDealItemForm: FC<AddonFormProps> = (props: AddonFormProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const formRef = useRef(null);
  const { planDetails, outletId, onClose, getAddonList, addonList, dealItemList, isDragDisabled = false } = props;
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [itemList, setItemList] = useState<any>();
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [priorityOptions, setPriorityOptions] = useState<any>();
  const [associatedItems, setAssociatedItems] = useState<any>([]);
  const [edit, setEdit] = useState<boolean>(false);
  const [same, setSame] = useState<any>(false);
  const [plan, setPlan] = useState<any>();

  useEffect(() => {
    // console.log(addonList);
  }, [itemList, selectedItems]);

  useEffect(() => {
    let totalAddonItems = [];
    // set addon item list
    if (addonList) {
      totalAddonItems = JSON.parse(JSON.stringify(addonList));
      setItemList(totalAddonItems);

      // set item priority options
      const priority = [];
      for (let i = 1; i <= addonList.length; i++) {
        priority.push({ key: i, value: i });
      }
      setPriorityOptions(priority);
    }
    // showing associated items on update
    if (totalAddonItems) {
      const plan = dealItemList && dealItemList.find((it) => it.planId === planDetails.planId);
      if (plan) {
        setPlan(plan);
        setSame(plan.sameForAll);
        totalAddonItems && totalAddonItems.map((itm, i) => {
          const planItem = plan.planItems && plan.planItems.find((it) => it.itemId === itm.itemId);
          if (planItem) {
            selectedItems.push(itm.itemId);
            associatedItems.push(planItem);
            totalAddonItems[i].priority = planItem.priority;
            totalAddonItems[i].price = planItem.price;
            if (planItem.timeInAdv || planItem.timeInAdv == 0) {
              totalAddonItems[i].timeInAdv = planItem.timeInAdv;
            }
          }
        });
        setSelectedItems(selectedItems);
        setAssociatedItems(associatedItems);
        totalAddonItems.splice(0, 0, ...plan.planItems);
        let mappedItems = new Map(totalAddonItems.map(o => [o.itemId,o]));
        var uniqueAddonItems = [...mappedItems.values()];
        setItemList(uniqueAddonItems);
      }
      if (associatedItems && associatedItems.length) {
        setEdit(true);
      }
    }
  }, []);

  const handleItemStatus = (e, item, i) => {
    let selItems = JSON.parse(JSON.stringify(selectedItems));
    let assItems = associatedItems;
    if (selItems && selItems.length) {
      const index = selItems.findIndex((ind) => ind === item.itemId);
      if (index === -1) {
        selItems.push(item.itemId);
        assItems.push(item);
      } else {
        selItems.splice(index, 1);
        assItems.splice(index, 1);
      }
    } else {
      selItems = [];
      assItems = [];
      selItems.push(item.itemId);
      assItems.push(item);
    }
    let j = 0;
    let updateItemList = itemList;
    updateItemList = updateItemList.map((itemDetails, i) => {
      console.log('itemDetails', itemDetails);
      let isPlanItem = selItems && selItems.findIndex((itm) => itm === itemDetails.itemId) !== -1;
      let abc = {
        ...itemDetails,
        priority: isPlanItem ? j + 1 : 0,
        timeInAdv: itemDetails.timeInAdv ? itemDetails.timeInAdv : plan && plan.sameForAll ? updateItemList[0].timeInAdv : '',
      }
      if (isPlanItem) {
        j = j + 1;
      }
      return abc;
    })
    assItems = updateItemList.filter( function( el ) {
      return selItems.indexOf( el.itemId ) !== -1;
    } );
    console.log('itemsList', updateItemList)
    setItemList(updateItemList);
    setSelectedItems(selItems);
    setAssociatedItems(assItems);
  };

  const handlePriorityChange = (item, i, value) => {
    const detail = JSON.parse(JSON.stringify(associatedItems));
    const index = detail.findIndex((ind) => ind.itemId === item.itemId);
    if(index > -1) {
      detail[index].priority = parseInt(value);
      setAssociatedItems(detail);
    }
    itemList[i].priority = parseInt(value);
    setItemList(itemList);
  };

  const handlePriceChange = (item, i, value) => {
    const detail = JSON.parse(JSON.stringify(associatedItems));
    const index = detail.findIndex((ind) => ind.itemId === item.itemId);
    // decimal to 2 places
    let decimalVal;
    const numStr = String(value);
    // String Contains Decimal
    let len = 0;
    if (numStr.includes('.')) {
      len = numStr.split('.')[1].length;
    };
    if (numStr.split('.')[1] === "") {
      decimalVal = value;
    } else if (len <= 2) {
      decimalVal = value;
    } else {
      const val = (Math.floor(parseFloat(value) * 100) / 100).toFixed(2);
      decimalVal = parseFloat(val);
    }
    console.log(decimalVal);
    if(index > -1) {
      detail[index].price = decimalVal;
      setAssociatedItems(detail);
    }

    itemList[i].price = decimalVal;
    setItemList(itemList);
  };

  const handleTimeInAdvChange = (item, i, value) => {
    const detail = JSON.parse(JSON.stringify(associatedItems));
    const index = detail.findIndex((ind) => ind.itemId === item.itemId);
    // decimal to 2 places
    let decimalVal = value ? parseFloat(value) : '';
    // const numStr = String(value);
    // // String Contains Decimal
    // let len = 0;
    // if (numStr.includes('.')) {
    //   len = numStr.split('.')[1].length;
    // };
    // if (numStr.split('.')[1] === "") {
    //   decimalVal = value;
    // } else if (len <= 2) {
    //   decimalVal = value;
    // } else {
    //   const val = (Math.floor(parseFloat(value) * 100) / 100).toFixed(2);
    //   decimalVal = parseFloat(val);
    // }
    // console.log(decimalVal);
    if(index > -1) {
      detail[index].timeInAdv = decimalVal;
      setAssociatedItems(detail);
    }
    let itemsList = JSON.parse(JSON.stringify(itemList));
    itemsList[i].timeInAdv = decimalVal;
    setItemList(itemsList);
  };

  const checkFloat = () => {
    let assItems = associatedItems;
    assItems = itemList.filter( function( el ) {
      return selectedItems.indexOf( el.itemId ) !== -1;
    } );
    let planItm = assItems ? JSON.parse(JSON.stringify(assItems)) : undefined;
    assItems && assItems.map((itm, i) => {
      if (typeof itm.price === 'string') {
        planItm[i].price = parseFloat(itm.price);
      }
    })
    return planItm;
  };

  const handleAddonItemAssociation = async () => {
    setIsLoading(true);
    try {
      let response;
      let planItms = checkFloat();
      if (edit) {
        response = await Asf.user.updateDealItemAssociation({ ...planDetails, outletId: outletId, planItems: planItms, sameForAll: same }, outletId, planDetails.planId);
      } else {
        response = await Asf.user.createDealItemAssociation({ ...planDetails, outletId: outletId, planItems: planItms, sameForAll: same });
      }
      console.log(response);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      getAddonList();
      onClose();
    } catch (error) {
      console.log('Error = ', error);
    }
    setIsLoading(false);
  };

  const handleCheck = (e) => {
    setSame(e.currentTarget.checked);
    let topTimeInAdv = itemList && itemList[0] && itemList[0].timeInAdv;
    if (topTimeInAdv && e.currentTarget.checked) {
      itemList.forEach((item) => {
        item.timeInAdv = topTimeInAdv;
      })
    }
    setItemList(itemList);
  }

  return (
    <Box width="720px" sx={{ p: 3 }} >
      <FormControlLabel
        sx={{mb: 2}}
        control={(
          <Checkbox
            onChange={handleCheck}
            name="sameForAll"
            color="primary"
            checked={same}
            value={plan && plan.sameForAll}
            disabled={!itemList || !itemList[0] || !itemList[0].timeInAdv}
          />
        )}
        label="Same time in advance for all"
      />
      {itemList && itemList.map((item, i) => (
        <DragItem
          item={item}
          i={i}
          isDragDisabled={isDragDisabled}
          selectedItems={selectedItems}
          priorityOptions={priorityOptions}
          handlePriorityChange={handlePriorityChange}
          handleTimeInAdvChange={handleTimeInAdvChange}
          handlePriceChange={handlePriceChange}
          handleItemStatus={handleItemStatus}
          setItemList={setItemList}
	        itemList={setItemList} />
      ))}
      <Divider />
      <Box
        sx={{
          float: 'right',
          m: 2
        }}
      >
        <LoadingButton
          color="primary"
          size="large"
          type="button"
          onClick={handleAddonItemAssociation}
          variant="contained"
          sx={{ width: '125px' }}
          pending={isLoading}
        >
          {planDetails && planDetails.itemId ? 'Update' : 'Save'}
        </LoadingButton>
      </Box>
    </Box>
  );
};

export default AddDealItemForm;