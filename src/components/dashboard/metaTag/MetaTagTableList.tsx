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
  Grid
} from '@material-ui/core';
import Label from 'src/components/Label';
import PencilIcon from 'src/icons/PencilAlt'
import { ConfirmDialogNew, DropDownNew } from 'src/components/common';

interface MetaTagTableListProps {
  tagList: any;
  isLoading?: boolean;
  handleUpdateItem?: any;
  userRole: string;
  handleUpdateTag: any;
}

const tableHeader = [
  // { key: 'Image', value: 'imageUrl' },
  { key: 'Tag Name', value: 'tagName' },
  { key: 'Description', value: 'description' },
  { key: 'Enable', value: 'enable' },
  // { key: 'Edit', value: 'edit' }
];

const MetaTagTableList: FC<MetaTagTableListProps> = (props: MetaTagTableListProps) => {
  const { tagList, isLoading, userRole, handleUpdateTag } = props;
  const [tagStatus, setTagStatus] = useState<any>([]);
  const [isStatus, setIsStatus] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [updatedData, setUpdatedData] = useState<any>();

  useEffect(() => {
    // get tag status enable/disable
    let status = [];
    for (let i = 0; i < tagList.length; i++) {
      if (tagList[i].enable) {
        status.push(tagList[i].tagId);
      }
    }
    setTagStatus(status);
  }, [tagList]);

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
    // handleFormDialog('item');
    // handleItemDetails(item);
    // handleDialogOpen(true);
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    handleUpdateTag(updatedData, isStatus);
  };
  
  const handleCancel = () => {
    setOpenDialog(false);
  };

  const statusChange = (newstatus, newdata) => {
    const status = JSON.parse(JSON.stringify(tagStatus));
    if (status && status.length) {
      const index = status.findIndex((id) => id === newdata.tagId);
      if (index === -1) {
        status.push(newdata.id);
      } else {
        status.splice(index, 1);
      }
    } else {
      status.push(newdata.id);
    }
    setTagStatus(status);
    setIsStatus(newstatus);
    setUpdatedData(newdata);
    setOpenDialog(true);
  };

  return (
    <>
      <ConfirmDialogNew
        cancelText="Cancel"
        color={
          isStatus
            ? 'success'
            : 'error'
        }
        okText={isStatus ? 'Active' : 'Inactive'}
        open={openDialog}
        title="Status Change"
        handleClose={handleCancel}
        handleOk={handleConfirm}
        icon
      >
        {isStatus ? (
          <Grid>Are you sure? You want to Activate this Service!</Grid>)
          : (<Grid>Are you sure? You want to Deactivate this Service!</Grid>
          )}
      </ConfirmDialogNew>
      {isLoading ?
        <Skeleton variant="rectangular" width="100%" height={150} sx={{ mt: '80px' }} />
        :
        <Table width="700">
          <TableHead>
            <TableRow>
              {tableHeader.map((item) => (
                <TableCell>
                  {item.key}
                </TableCell>
              ))}
              <TableCell align="right">
                Edit
              </TableCell>
            </TableRow>
          </TableHead>
          {tagList && tagList.map((item, index) => {
            const e = 'working';
            console.log(e);
            return (
              <TableBody>
                <TableRow hover>
                  {/* <TableCell
                    variant="head"
                  >
                    {getImage(item)}
                  </TableCell> */}
                  <TableCell>
                    {item.tagName}
                  </TableCell>
                  <TableCell>
                    {item.tagDescription ? item.tagDescription : 'NA'}
                  </TableCell>
                  <TableCell>
                    {/* <Switch
                      color="primary"
                      name={item.itemId}
                      onChange={handleSwitchChange}
                      checked={tagStatus && tagStatus.includes(item.itemId)}
                    // checked={item.enable}
                    /> */}
                    {userRole === 'BIZ' ? (
                      <DropDownNew
                        status={item.enable}
                        value={(item.enable === 'true' || item.enable === true) ? 0 : 1}
                        defaultValue={item.enable}
                        onChange={(newStatus) => statusChange(newStatus, item)}
                        color={(item.enable === 'true' || item.enable === true) ? 'primary' : 'secondary'}
                        type='button'
                      />
                    ) : (
                      <Label color={(item.enable === 'true' || item.enable === true) ? 'success' : 'error'}>
                        {(item.enable === 'true' || item.enable === true) ? 'Active' : 'InActive'}
                      </Label>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      disabled
                      sx={{
                        justifyContent: "center",
                        alignItems: "center"
                      }}
                      onClick={() => handleEditItem(item)}
                    >
                      <PencilIcon fontSize="medium" />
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

export default MetaTagTableList;