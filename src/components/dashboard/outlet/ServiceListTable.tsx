import React, { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button
} from '@material-ui/core';
import ConfirmDialogNew from 'src/components/common/ConfirmDialogNew';
import { Asf } from 'src/services';
import { DropDownNew } from 'src/components/common';
import useAuth from 'src/hooks/useAuth';
import Label from 'src/components/Label';
import ArrowRightIcon from '../../../icons/ArrowRight';
import PencilAltIcon from '../../../icons/PencilAlt';

interface ServiceListTableProps {
  services: any[];
}

const status = [
  { value: true, label: 'Active' },
  { value: false, label: 'Inactive' }
];

const ServiceListTable: FC<ServiceListTableProps> = (props: ServiceListTableProps) => {
  const { services } = props;
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();
  const [outletServices, setOutletServices] = useState(services);
  const [openDialog, setOpenDialog] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [newData, setNewData] = useState([]);

  useEffect(() => {
    setOutletServices(services);
    console.log('working');
  }, [services]);

  const handleServiceClick = (product, isEdit) => {
    navigate(`/app/outlets/${product.outletId}/service`, {
      state: {
        serviceDetail: product,
        edit: isEdit
      }
    });
  };

  const updateOutletServiceStatus = async (newStatus: any, service: any) => {
    if (service.status !== newStatus) {
      const statusObj = {
        status: newStatus
      };
      try {
        const response = await Asf.user.updateOutletService(statusObj, service.outletId, service.id);
        const updatedServices = outletServices.map((ser) => {
          if (ser.id === service.id) {
            ser.status = newStatus;
          }
          return ser;
        });
        setOutletServices(updatedServices);
        // setLoading(false);
        enqueueSnackbar(response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
      } catch (error) {
        console.log('Error', error);
        // setLoading(false);
      }
    }
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    updateOutletServiceStatus(isStatus, newData);
  };
  const handleCancel = () => {
    setOpenDialog(false);
  };

  const statusChange = (newstatus, newdata) => {
    setOpenDialog(true);
    setNewData(newdata);
    if (newstatus === true || newstatus === 'true') {
      // newstatus = true;
      setIsStatus(true);
    } else if (newstatus === false || newstatus === 'false') {
      // newstatus = false;
      setIsStatus(false);
    } else console.log('error');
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
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              Service Name
            </TableCell>
            <TableCell>
              Status
            </TableCell>
            <TableCell>
              Action
            </TableCell>
            <TableCell align="right">
              View
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {outletServices.map((product) => {
            const e = 'working';
            console.log(e);
            return (
              <TableRow
                hover
                key={product.id}
              >
                <TableCell>
                  {product.serviceId === 'BOWLING' ? 'ENTERTAINMENT' : product.serviceId}
                </TableCell>
                <TableCell>
                  {user.role !== 'ADM' ? (
                    <DropDownNew
                      status={status}
                      value={(product.status === 'true' || product.status === true) ? 0 : 1}
                      defaultValue={product.status}
                      onChange={(newStatus) => statusChange(newStatus, product)}
                      color={(product.status === 'true' || product.status === true) ? 'primary' : 'secondary'}
                    />
                  ) : (
                    <Label color={(product.status === 'true' || product.status === true) ? 'success' : 'error'}>
                      {(product.status === 'true' || product.status === true) ? 'Active' : 'InActive'}
                    </Label>
                  )}
                </TableCell>
                <TableCell>
                  {user.role !== 'ADM' ? (
                    <Button
                      color="primary"
                      size="small"
                      startIcon={<PencilAltIcon />}
                      variant="contained"
                      onClick={() => handleServiceClick(product, true)}
                    >
                      Edit
                    </Button>
                  ) : null}
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={() => handleServiceClick(product, false)}
                  >
                    <ArrowRightIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
};

export default ServiceListTable;
