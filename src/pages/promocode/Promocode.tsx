import {
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Input,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Typography,
  Dialog,
  DialogContent,
  DialogContentText,
} from "@material-ui/core";
import React, { useState, useEffect, ChangeEvent } from "react";
import { CSVLink } from "react-csv";
import DeleteIcon from "@material-ui/icons/Delete";
import EditIcon from "@material-ui/icons/Edit";
import { Helmet } from "react-helmet-async";
import { Link as RouterLink, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useAuth from "src/hooks/useAuth";
import { Asf } from "../../services";
import moment from "moment";
import Label from "src/components/Label";
import PencilIcon from "src/icons/PencilAlt";
import DeleteDialog from "src/components/common/DeleteDialog";
import { useSnackbar } from "notistack";

function createData(
  Name: string,
  Discount: number,
  ValidFrom: string,
  ExpiersOn: string,
  Status: boolean,
  UsageLimit: number,
  UsedCode: number
) {
  return { Name, Discount, ValidFrom, ExpiersOn, Status, UsageLimit, UsedCode };
}

const Promocode = (): any => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const location = useLocation();
  const params: any = useParams();
  const [promoCodelist, setPromolist] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
  const [exportList, setExportList] = useState<any[]>([]);
  const [promoCode, setPromoCode] = useState<any>();

  useEffect(() => {
    console.log(params, location, user);
    getPromolist();
    // setInitialValues(iniValues);
  }, []);

  useEffect(() => {
    console.log("deleteUseEffect", deleteDialog);
  }, [deleteDialog]);

  const getPromolist = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getPromoList(user.id);
      console.log("response", response.promoCodelist);
      setPromolist(response.promoCodelist);
    } catch (error) {
      console.log(error);
    }
    setIsLoading(false);
  };
  
  const deletePromotion = async (promoId): Promise<void> => {
    try {
      let response;
      response = await Asf.user.deletePromotion(user.id, promoId);
      getPromolist();
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });

    } catch (error) {
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
    setDeleteDialog(false)
  };

  const handleDialogDelete = (promo) => {
    setPromoCode(promo)
    setDeleteDialog(true);
  };

  const handleCancel = () => {
    setDeleteDialog(false);
    setPromoCode(undefined)
    console.log(deleteDialog);
  };

  const handleExport = (voucherCodes) => {
    let exportArr = [];
    voucherCodes.forEach((data) => {
      exportArr.push({ code: data })
    })
    // let voucherList = voucherCodes.join(",")
    // console.log('voucherCodes Export',exportArr)
    setExportList(exportArr)

  };

  // console.log("deleteDialog", deleteDialog);
  return (
    <>
      <Helmet>
        <title>Promocodes</title>
      </Helmet>
      <Dialog open={deleteDialog} onClose={handleCancel}>
        <DialogContent>
          <DialogContentText>
            <Typography
              color="textSecondary"
              variant="subtitle1"
              fontWeight="Bold"
            >
              Are you sure you want to delete this Promotion?
            </Typography>
          </DialogContentText>
        </DialogContent>
        <Grid
          container
          direction="row"
          justifyContent="center"
          alignItems="center"
        >
          <Box sx={{ m: 2 }}>
            <Button
              variant="contained"
              onClick={() => setDeleteDialog(false)}
            // size="small"
            // style={{ width: "100px" }}
            >
              Cancel
            </Button>
          </Box>
          <Box>
            <Button
              variant="contained"
              onClick={() => { deletePromotion(promoCode.promoId) }}
              color="secondary"
            >
              Delete
            </Button>
          </Box>
        </Grid>
      </Dialog>
      <Container className="bz-container">
        <Box
          sx={{
            backgroundColor: "background.default",
            minHeight: "100%",
            py: 4,
          }}
        >
          <Box>
            <Grid container justifyContent="space-between" spacing={3}>
              <Grid item>
                <Typography color="textPrimary" variant="h5">
                  Promocodes
                </Typography>
              </Grid>
              <Grid item>
                <Box>
                  <Button
                    color="primary"
                    component={RouterLink}
                    // to="/browse"
                    to="/app/promocode/new"
                    variant="outlined"
                    sx={{ width: "215px", float: "right" }}
                  >
                    Add Promocode
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Container>
      <Divider />
      {promoCodelist &&
        promoCodelist.length ?
        <Table>


          <TableHead>
            <TableRow>
              <TableCell>
                {/* {item.key} */}

                <Typography
                  variant="subtitle1"
                  fontWeight="Bold"
                // sx={{ mb: 2 }}
                >
                  Promotion Name
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle1"
                  fontWeight="Bold"
                // sx={{ mb: 1 }}
                >
                  Promotion Type
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle1"
                  fontWeight="Bold"
                // sx={{ mb: 1 }}
                >
                  Discount
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle1"
                  fontWeight="Bold"
                // sx={{ mb: 1 }}
                >
                  Valid From
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle1"
                  fontWeight="Bold"
                // sx={{ mb: 1 }}
                >
                  Expires On
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle1"
                  fontWeight="Bold"
                // sx={{ mb: 1 }}
                >
                  Status
                </Typography>
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle1"
                  fontWeight="Bold"
                // sx={{ mb: 1 }}
                >
                  Code
                </Typography>
              </TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          {isLoading ? (
            <Skeleton variant="rectangular" />
          ) : (

            <TableBody>
              {
                promoCodelist.map((promocode) => (
                  <TableRow key={promocode.promotionName}>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="subtitle1"
                        fontWeight="Bold"
                      >
                        {promocode.promotionName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="subtitle1"
                        fontWeight="Bold"
                      >
                        {promocode.promotionType}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="subtitle1"
                        fontWeight="Bold"
                      >
                        {promocode.discountType === "percent" ?
                          `${promocode.discountValue}%` :
                          `$${promocode.discountValue ? promocode.discountValue : promocode.maxDiscount}`}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="subtitle1"
                        fontWeight="Bold"
                      >
                        {moment(promocode.validFromDate).format("MM/DD/YYYY")}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="subtitle1"
                        fontWeight="Bold"
                      >
                        {moment(promocode.expiryDate).format("MM/DD/YYYY")}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Label
                        color={
                          promocode.enable === "true" || promocode.enable === true
                            ? "success"
                            : "error"
                        }
                      >
                        {promocode.enable === "true" || promocode.enable === true
                          ? "Active"
                          : "InActive"}
                      </Label>
                    </TableCell>
                    <TableCell>
                      {promocode.promotionType === "coupon" ?
                        <Typography
                          color="textSecondary"
                          variant="subtitle1"
                          fontWeight="Bold"
                        >
                          {promocode.promoCodes}
                        </Typography> :
                        <Button
                          color="primary"
                          type="button"
                        //  variant="contained"
                        //  sx={{
                        //    float: 'right'
                        //  }}
                        >
                          <CSVLink
                            data={exportList}
                            //  headers={filterColumns(bookingList)}
                            filename={`${promocode.promotionName}.csv`}
                            onClick={(event, done) => handleExport(promocode.promoCodes)}
                            className='csv_link'
                          >
                            Download as CSV
                          </CSVLink>
                        </Button>

                      }

                    </TableCell>
                    <TableCell>
                      <Button
                        component={RouterLink}
                        color="primary"
                        // to="/browse"
                        to={`/app/promocode/edit/${promocode.promoId}`}
                        state={{ promoCodeList: promoCodelist }}
                      >
                        <PencilIcon fontSize="medium" />
                      </Button>
                      <Button color="secondary" onClick={()=>handleDialogDelete(promocode)}>
                      <DeleteIcon />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          )}
        </Table>
        :
        <>
          {isLoading ? (
            <Skeleton variant="rectangular" width="100%" height={300} />
          ) : (
            <Typography variant="h6" color="textSecondary" sx={{ m: 2, textAlign: 'center', mt: 8 }}>{t('noPromolistText')}</Typography>
          )}
        </>
      }
    </>
  );
};

export default Promocode;
