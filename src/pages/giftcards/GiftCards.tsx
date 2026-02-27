import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  Container,
  Grid,
  Divider,
  Typography,
  IconButton,
  Button,
  Avatar,
  TextField,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Skeleton,
} from "@material-ui/core";
import { Link as RouterLink, useLocation, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import PencilAltIcon from "../../icons/PencilAlt";
// import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import ChevronRightIcon from "../../icons/ChevronRight";
import { LoadingButton } from "@material-ui/lab";
import { Asf } from "../../services";
import useAuth from "src/hooks/useAuth";

const giftCardJson = [
  {
    id: "",
    title: "",
    description: "",
    richDescription: "url",
    imageUrl: "",
    pwaStatus: true,
    adminStatus: true,
    enableGiftCardPrice: false,
    status: true,
    outletId: [],
    pricing: [
      {
        giftCardPrice: 0,
        buyingPrice: 0,
      },
    ],
    maxperson: 0,
  },
];

const GiftCards = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [giftCardList, setGiftCardList] = useState<any>();
  const [giftCardDetail, setGiftCardDetail] = useState<any>();
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [isGiftCardLoaded, setIsGiftCardLoaded] = useState<boolean>(false);
  useEffect(() => {
    getGiftCardlist();
  }, []);

  const handleSelectedGiftCard = async (i, value): Promise<void> => {
    console.log("value", i, value);
    try {
      setSelectedIndex(i);
      localStorage.setItem("giftCardListIndex", i);
      const response = await Asf.user.giftCardDetail(
        value.businessId,
        value.giftCardId
      );
      console.log("response", response);
      setGiftCardDetail(response.giftCardDetails);
      if (response.status === 200) {
        setIsGiftCardLoaded(true);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getGiftCardlist = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.giftCardList(user.id);
      // console.log("response", response);
      setGiftCardList(response.giftCardlist);
      console.log("giftCardList", response.giftCardlist[0]);
      let value = {
        businessId: response.giftCardlist[0].businessId,
        giftCardId: response.giftCardlist[0].giftCardId,
      };

      handleSelectedGiftCard(0, value);
    } catch (error) {
      console.log(error);
    }
    setIsLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Gift Cards</title>
      </Helmet>
      <Container>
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
                  Gift Cards
                </Typography>
              </Grid>
              <Grid item>
                <Box>
                  <Button
                    color="primary"
                    component={RouterLink}
                    to="/app/giftcard/new"
                    variant="outlined"
                    sx={{ width: "215px", float: "right" }}
                  >
                    Add Gift Card
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Container>
      <Divider />
      {isGiftCardLoaded ? (
        <Grid item md={12} >
          <Box sx={{ mb: 2 }}>
            <Button
              color="primary"
              size="small"
              startIcon={<PencilAltIcon />}
              variant="contained"
              component={RouterLink}
              to={`/app/giftcard/edit/${giftCardDetail.giftCardId}`}
              sx={{ float: "right" }}
            >
              Edit
            </Button>
          </Box>
        </Grid>
      ) : null}
      <Grid container md={12} spacing={2} sx={{ mt: 0 }}>
      {/* <Grid item md={12} spacing={2} sx={{ mt: 0 }}> */}
      {/* <Grid container md={3} spacing={2} sx={{ mt: 0 }}> */}
        <Grid item md={3} spacing={2} sx={{ml: 1,mt: 0 }} >
          {isLoading ? (
            <Skeleton variant="rectangular" width="100%" height={200} />
          ) : (
            <>
              {giftCardList && giftCardList.length ? (
                <Card>
                  <List>
                    {giftCardList &&
                      giftCardList.map((giftcard, i) => (
                        <ListItem
                          divider={i < giftCardList.length - 1}
                          key={giftcard.id}
                          onClick={() => handleSelectedGiftCard(i, giftcard)}
                          selected={selectedIndex === i}
                        >
                          <ListItemText>
                            <Typography color="textPrimary" variant="subtitle2">
                              {giftcard.title}
                            </Typography>
                          </ListItemText>
                          <ListItemSecondaryAction>
                            <Tooltip title="view" disableHoverListener>
                              <IconButton
                                edge="end"
                                onClick={() =>
                                  handleSelectedGiftCard(i, giftcard)
                                }
                              >
                                <ChevronRightIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))}
                  </List>
                </Card>
              ) : (
                <Typography color="textPrimary" variant="subtitle2">
                  No Gift Cards added
                </Typography>
              )}
            </>
          )}
        </Grid>
      {/* </Grid> */}
      
      {!isGiftCardLoaded ? null : (
          <Grid item md={8}>
            <Grid container md={12}>
              <Grid  item md={7}>
                <Box
                  boxShadow={2}
                  sx={{ width: "380px", height: "200px" }}
                  borderRadius={1}
                >
                  <Avatar
                    variant="rounded"
                    sx={{ width: "380px", height: "200px" }}
                  >
                    <img
                      alt="Gift Card Img"
                      src={giftCardDetail.imageUrl}
                      style={{ width: "380px", height: "200px" }}
                    />
                  </Avatar>
                </Box>
              </Grid>
              <Grid item md={5} sx={{ pl: 6 }}>
                  {/* <Box sx={{ ml: 9 }}> */}
                    <Typography color="textPrimary" variant="subtitle2">
                      Name : {giftCardDetail.title}
                    </Typography>
                    <Typography color="textPrimary" variant="body2">
                      Gift Card Discription : {giftCardDetail.description}
                    </Typography>
                  {/* </Box> */}
                </Grid>
                <Grid item md={12}>
              <Table>
                <TableHead>
                  <TableRow></TableRow>
                </TableHead>
                <TableBody>
                  <TableCell>Admin Status</TableCell>
                  <TableCell>PWA Status</TableCell>
                  <TableRow>
                    <TableCell>
                      {giftCardDetail.adminStatus ? "Active" : "Inactive"}
                    </TableCell>
                    <TableCell>
                      {giftCardDetail.pwaStatus ? "Active" : "Inactive"}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              </Grid>
              <Grid item md={12}>
              <Card>
                <Table>
                  <TableBody>
                    {/* <TableRow>
                      <TableCell>
                        <Typography color="textPrimary" variant="subtitle2">
                          Max Person To send
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography color="textSecondary" variant="body2">
                          6
                        </Typography>
                      </TableCell>
                    </TableRow> */}
                    <TableRow>
                      <TableCell>
                        <Typography color="textPrimary" variant="subtitle2">
                          Addded Price
                        </Typography>
                      </TableCell>
                      {giftCardDetail.pricing.map((price) => (
                        <TableRow>
                          <TableCell>
                            <Typography color="textSecondary" variant="body2">
                              Gift Card BuyingPrice - {price.buyingPrice}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography color="textSecondary" variant="body2">
                              Gift Card Value - {price.giftCardPrice}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <Typography color="textPrimary" variant="subtitle2">
                          Selected Outlets
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {giftCardDetail.outletId.map((outlets) => (
                          <Typography color="textSecondary" variant="body2">
                            {outlets.name}
                          </Typography>
                        ))}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Card>
            </Grid>
            </Grid>
          </Grid>
        )}
        {/* </Grid> */}
         </Grid>
    </>
  );
};

export default GiftCards;
