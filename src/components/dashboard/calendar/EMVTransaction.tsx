import React, { FC, useEffect, useState } from 'react';
import {
  Button, Typography
} from '@material-ui/core';
import { Asf } from 'src/services/Asf';
import { nanoid } from 'nanoid';
import ConfirmDialogNew from 'src/components/common/ConfirmDialogNew';
import { useSnackbar } from 'notistack';
import { useDispatch, useSelector } from 'src/store';
import { setBookingDetail } from 'src/slices/calendar';
import { Utils } from 'src/services/Utils';
import { bookingStatusList } from 'src/constants';
import { setCurrentPerson, setCurrentSplit, setCurrentSplitId, setCurrentSplitTip, setCurrentTip, setSplitPayDetails, setSplitTipAmount, setTipAmount } from 'src/slices/payment';
import { getUpdatedSplitDetails } from './PayUtils';

interface EMVTransactionProps {
  payableAmount: number;
  setPayableAmount: any;
  booking: any;
  setShowPopup: any;
  isFullPay: boolean;
  promoResponse: any;
  handleShow: any;
  navigateStepperTab: any;
  editBooking: boolean;
  getServiceFee: any;
  setEMVTransactionApproved: any;
  handleBookingDetails: any;
  resetPayment: any;
  handleBlockSwitch: any;
  paymentType: string;
}

const iPadARQC = "opType=EMV_ARQC&errorCode=0&errorMessage=OK&operationStatus=00&quickChipMode=true&arqcData=01A7F98201A3DFDF540A00000000000000000000DFDF550182DFDF250F423534323846353039313232334141FA82017970820175DFDF5301005F200F43415244484F4C4445522F564953415F30020201DFDF4D273B343134373030303033303030393630353D32373038323031303030303030303030303030303FDFDF520106DF810C0103F8820115DFDF5981F8238C22385386FBCCD05CC1215B47FD865C538C2B52693B4B4FDA8C011CC4385ED5F114A69E1F3A0AE9BE30ABC7A4BEC4F52BA9640D2E086E925D60D9C2F03AE0FDD7431F6C42D93C6ADB9445FA9F7E2D380F9B841E319F9E2D98AA1874EECC7D1690F8ACBF043438B1E506AC6B33F390D4FF831B1DED88F3ABAD81A4A69E69F875EE989D951B9370754F9BAA5660B68BDBBCE4109BB7A437D020D61762D23EDB37C385D13C57092B255B91878BB0702B584EFA17786F7E75FDCF775D30790021CA68016ABE82B11B297318E9132E1E90A419F32238963CD813DB80D91F204C409368E2C1F5464DCF1FB33AF2DBCC0737D9890BA7D39ABB5BDFDF560A9016140B5428F5000035DFDF570180DFDF580107820220009F6E04207000000000000000&passInData="

const arqcData = "01D1F98201CDDFDF540A9070020B53233500000EDFDF550182DFDF250742353332333335FA8201AB708201A7DFDF530100DFDF4D273B343234363331303030343030373533393D30303030303030303030303030303030303030303FDFDF520105F882016EDFDF598201509A85CF9BFD6B8B322974F4B39879787498CD86C42B21E13442D686E7423FE9C4EB1E29A5C9F5961B4604B8D9B10000E3F8E3B109BEFBCA593BDD01E485E48DBCEA20DD49A52791988C8B712F77D4FC77EAFE21687AF349DBFEED3D8D5C681B3B312A9F1D44D3DDD81B054C42A5E19360E06F11FCC3D5E066C554C4DBB8D199086E94E9B7364A64E91521A9AB6583823FC475A853A66BEEC6651CEAA0B8576359891E07ADF9BE27FC5E12E48A859B5D6DA424F1F66F4AF367D11FF8B82E5E83661D7D9B8F00F3CFCAD6C74A17433D4D39D7F9AA68EC644F4058EF03113EE1EC10B8DF7AF16976AB465B29BDBB211EF3123D5EA5DFF1350F298D5CE98B2684B265E1DB293F47A22057ED306A07EDFD72F85D75BDDFB6304C15E8BC2E234CF51D728DFEA6A95082703F523C776AD60332687426AA0E06DC7C6EB9AA605AD61BCC240581161C519A2D988C99789E9262EAB3DFDF560A9070020B53233500000EDFDF570180DFDF5801070000000000959E31C2";

const sampleArcq = "arqcdata=01D1F98201CDDFDF540A9070020B53233500000EDFDF550182DFDF250742353332333335FA8201AB708201A7DFDF530100DFDF4D273B343234363331303030343030373533393D30303030303030303030303030303030303030303FDFDF520105F882016EDFDF598201509A85CF9BFD6B8B322974F4B39879787498CD86C42B21E13442D686E7423FE9C4EB1E29A5C9F5961B4604B8D9B10000E3F8E3B109BEFBCA593BDD01E485E48DBCEA20DD49A52791988C8B712F77D4FC77EAFE21687AF349DBFEED3D8D5C681B3B312A9F1D44D3DDD81B054C42A5E19360E06F11FCC3D5E066C554C4DBB8D199086E94E9B7364A64E91521A9AB6583823FC475A853A66BEEC6651CEAA0B8576359891E07ADF9BE27FC5E12E48A859B5D6DA424F1F66F4AF367D11FF8B82E5E83661D7D9B8F00F3CFCAD6C74A17433D4D39D7F9AA68EC644F4058EF03113EE1EC10B8DF7AF16976AB465B29BDBB211EF3123D5EA5DFF1350F298D5CE98B2684B265E1DB293F47A22057ED306A07EDFD72F85D75BDDFB6304C15E8BC2E234CF51D728DFEA6A95082703F523C776AD60332687426AA0E06DC7C6EB9AA605AD61BCC240581161C519A2D988C99789E9262EAB3DFDF560A9070020B53233500000EDFDF570180DFDF5801070000000000959E31C2&operationStatus=00&errorCode=0&errorMessage=OK&opType=EMV_ARQC&passInData=&quickChipMode=True&arpcType=1"

const batchData = { "batchData": "02BAF98202B6DFDF540A9070020B532335000010DFDF550182DFDF250742353332333335FA820294F0820290F182000ADFDF1A0101DFDF1B0100F8820176DFDF59820158013EB2D79926D1253777EB5D15328FE6EEE525CCBA66E3C69EE8C2739432A26F7C0FE17147C7C4B34277259CF5021C14319E664B44BF4FAAF11DB218AC85794BEF68A4EEC1793DC62B8E3763BBC3D9E09D7E57A009805B5278942A2B302C68C15FAEEA99A819EE6CA3E6A7B9305AB06E91FD2FACDF9C1EA881E1A805C66CB70CA83CDF266DC9540A9A3C727A19D88A47E40019DCA692F7864AE99FB906D0B67E65C54AA79CAC0AC467320E024640760AF450A6B57B87F41DAD9E60074F09FBFB773641C7D104B238B643F91FA2A985F34444691776241D1B361DD887E32CF98311DFC0C2A6EE37EC623D9C354AC2F8B0B39AD02841C1796C73AF1DB018F43AFF0FF0685D3A2FFBA14936E7B78B80892B10569714F5E49E27C88324F15DABBF18E87AC7F34DD26AF8DA7A4D288A77170A8134BF95B165E5235804DD50DD08A358F3113711F2A2E250F0041CB83609DD05BE5661963BBF2D52DFDF560A9070020B532335000010DFDF570180DFDF580107F78201049C01005F25032206265F24032706305F2A0208405F3401015F5701009F02060000000001009F03060000000000009F0607A00000000310109F1101019F120A434841534520564953419F1C0830303030303030309F34035E00009F390105DFDF400103DFDF3E721B5A2056235428512D4E334A3A47404347404D3D54395B36613368316E2F752E7C2D842D8B2D922E992EA02FA72FAD31B333B835BC38C03AC33DC540C743C845C74DC550C352C055BC56B857B258AD58A6589E5797569054895383517D4F774C724A6C486846644461425D415A3F573DFFFFDFDF4D273B343234363331303030343030373533393D30303030303030303030303030303030303030303F000000009D3C2125", "operationStatus": "00", "errorCode": "0", "errorMessage": "OK", "opType": "EMV_TRANS_RESULT", "passInData": "" }


const EMVTransaction = (props: EMVTransactionProps) => {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  var CryptoJS = require("crypto-js");
  const { payableAmount, setPayableAmount, booking, setShowPopup, isFullPay, promoResponse, handleShow, navigateStepperTab, editBooking, getServiceFee, setEMVTransactionApproved, handleBookingDetails, resetPayment, handleBlockSwitch, paymentType } = props;
  const { gcDetails, isIpad } = useSelector((state) => state.calendar);
  const { isSplit, currentPerson, isCurrentSplit, splitPayDetails, isCurrentTip } = useSelector((state) => state.payment);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isBroserDialogOpen, setBrowserDialogOpen] = useState<boolean>(false);
  const [isCopyDialogOpen, setOpenCopyDialog] = useState<boolean>(false);
  const [copyDialogMsg, setCopyDialogMsg] = useState<string>("");
  const [copyData, setCopyData] = useState<any>();
  const [bData, setbData] = useState(booking);
  const [custId, setCustId] = useState('');
  const [custName, setCustName] = useState<any>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDataUpdated, setIsDataUpdated] = useState<boolean>(false);

  const mppgKeys = Object.freeze({
    1: "mppg-hw",
    2: "mppg1",
    3: "mppg2",
    4: "Token",
    5: "DataMasked",
    6: "CardType"
  });

  // check for magneflex browser
  // open a popup to ask user if he wants to browser data
  // setCopyDialogMsg("Do You want to copy Browser Information?");
  // setCopyData(JSON.stringify(navigator));
  // setOpenCopyDialog(true);
  useEffect(() => {
    if (Utils.checkBrowser()) {
      if (booking?.region) {
        sessionStorage.setItem("region", booking.region);
      }
      handleServiceFee();
    } else {
      setBrowserDialogOpen(true);
    }
  }, []);

  // useEffect(() => {
  //   // initiate hardware connection
  //   requestSmartCard();
  //   console.log('EMV connection initiating useEffect');
  // }, []);

  useEffect(() => {
    if (booking && booking.customerDetails) {
      setCustName(booking.customerDetails.name);
    }
  }, [booking]);

  const handleServiceFee = async () => {
    if (editBooking && !booking.paymentDetails.status) {
      setIsDataUpdated(true);
      // initiate hardware connection
      requestSmartCard();
      console.log('EMV connection initiating useEffect');
    } else if (editBooking && gcDetails && !gcDetails.isCurrentlyApplied) {
      const response = await getServiceFee(false);
      if (response && response.status && response.status === 200) {
        setIsDataUpdated(true);
        // initiate hardware connection
        requestSmartCard();
        console.log('EMV connection initiating useEffect');
      }
    } else {
      setIsDataUpdated(true);
      // initiate hardware connection
      requestSmartCard();
      console.log('EMV connection initiating useEffect');
    }
  };

  // useEffect(() => {
  //   setCopyDialogMsg('Testing in progress')
  //   setOpenCopyDialog(true);
  // }, []);

  const getReservationDetails = async (bookings) => {
    let response;
    let details;
    try {
      let req;
      let tempBook;
      if (bookings.waitId && !bookings.bookingId && !bookings.itemId) {
        req = { date: bookings.start, waitId: bookings.waitId, outletId: bookings.outletId };
        response = await Asf.user.getWaitDetails(req);
        tempBook = response.wait;
      } else if (!bookings.userId) {
        req = { businessId: bookings.businessId, bookingId: bookings.bookingId, itemId: bookings.itemId, email: bookings.customerDetails.email, phone: bookings.customerDetails.phone };
        response = await Asf.user.getGuestBookingDetail(req);
        tempBook = response.bookingDetails;
      } else {
        response = await Asf.user.getBookingDetail(bookings.userId, bookings.bookingId, bookings.itemId);
        tempBook = response.booking;
      }
      if (typeof tempBook.serviceDescription === "string") {
        tempBook.serviceDescription = [tempBook.serviceDescription];
      }
      dispatch(setBookingDetail(tempBook));
      return tempBook;
    } catch (error) {
      console.log('Error', error);
    }
  };

  // This method is to copy data to clipboard
  const copyDataToClipboard = () => {
    console.log("Data Copied = ", copyData);
    navigator.clipboard.writeText(copyData);
    setOpenCopyDialog(false);
  };

  //This function is to termainate the transaction if user is using browser other than magneflex browser to make payment via hardware device
  const cancelTransaction = () => {
    console.log("EMV error: Browser not supported to make hardware transaction");
    setShowPopup({
      type: "error",
      message: "",
      isOpen: true,
    });

    setBrowserDialogOpen(false);
    resetPayment();
  }

  // This method is to create and return the customer id
  const getCustId = () => {
    let custIdEncoded = "";
    if (booking) {
      let string = `${booking.outletId},${booking.bookingId},${booking.waitId}`;
      string = `${string},${booking.itemId},${booking.date}`;
      var words = CryptoJS.enc.Utf8.parse(string);
      custIdEncoded = CryptoJS.enc.Base64.stringify(words);
      setCustId(custIdEncoded);
    }

    return custIdEncoded;
  }

  {/**This method is to get encoded card details */ }
  const arcqDataCallBack = (data) => {
    // alert(`arcqDataCallBack: data recieved ${data}`);
    try {
      // let data1 = data ? data : iPadARQC;
      if (data && data.length) {
        console.log("arcqDataCallBack", data);
        let finalARQC;
        if (isIpad) {
          const splitArrayWithEq = data.split("=");
          console.log('arqc seperated:', splitArrayWithEq && splitArrayWithEq.length && splitArrayWithEq[6]);
          const splitArraywithAmp = splitArrayWithEq[6].split("&");
          finalARQC = splitArraywithAmp[0];
        } else {
          const splitArrayWithEq = data.split("=");
          const splitArraywithAmp = splitArrayWithEq && splitArrayWithEq[1].split("&");
          console.log("arqcData0", splitArraywithAmp[0]);
          finalARQC = splitArraywithAmp[0];
        }

        // open a popup to ask user if he wants to copy arqc data
        if (booking.outletId === "bz-763830be-2e26-47d2-8925-6f51742595e2") {
          setCopyDialogMsg("Do You want to copy ARQC Data?");
          setCopyData(data);
          setOpenCopyDialog(true);
        }

        handleProcessPayment(finalARQC);
      } else {
        setIsDialogOpen(true);
        // alert(` arcqDataCallBack try error log ${data}`);
        enqueueSnackbar("Payment Cancelled!", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error'
        });
        console.log("arcqDataCallBack error log", data);
        // alert(`arcqDataCallBack error log = ${data}`);
        resetPayment();
      }
    } catch (error) {
      enqueueSnackbar("Payment Cancelled!", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });

      resetPayment();
      // alert(` arcqDataCallBack catch error log ${error}`);
      console.log("arcqDataCallBack catch error log", error);
    }
  };

  const batchDataCallback = (data) => {
    console.log("batchDataCallback", data);
    // alert(`batchDataCallback ${data}`);
  };

  const displayEMVMessageCallback = (data) => {
    console.log("displayEMVMessageCallback", data);
    // alert(`displayEMVMessageCallback ${data}`);
  };

  {/** Commands the Reader to perform an EMV transaction */ }
  const requestSmartCard = () => {
    var readerParam = new window["MTMagneFlexParameter"].readerParameter();
    readerParam.timeLimit = "1E";
    readerParam.endSession = "true";
    readerParam.amount = "1";
    readerParam.cashBack = "0";
    readerParam.option = "00";
    readerParam.currencyCode = "0840";
    readerParam.transactionType = "00";
    readerParam.sendBatchData = "true";
    readerParam.quickChipMode = "true";
    readerParam.cardType = "07";
    console.log("readerParam", readerParam);

    var requestParam = new window["MTMagneFlexParameter"].requestParameter();
    requestParam.operation = window["MagneFlexOp"].REQUEST_SMART_CARD_TRANSACTION;
    requestParam.httpMethod = window["HTTPMethod"].NONE;
    requestParam.fullScreenMode = false;
    requestParam.destinationURL = "";
    requestParam.closeDeviceAfter = true;
    console.log("requestParam", requestParam);
    //store emv message
    window["MTMagneFlexLib"].displayMessageCallback = displayEMVMessageCallback;
    // request smart card
    // alert(`initiating requestSmartCard...`)
    window["MTMagneFlexLib"].requestSmartCard(
      readerParam,
      requestParam,
      arcqDataCallBack,
      batchDataCallback,
      displayEMVMessageCallback
    );
    // for dev testing
    // arcqDataCallBack(iPadARQC);
    // let response = {
    //   body: {
    //     MagTranID: "febd34ee-2b29-4e77-9bf2-ff8fbb280118",
    //     TransactionOutput: { TransactionID: "303053130200095BHR5", IsTransactionApproved: true },
    //     DataOutput: {}
    //   }
    // };
    // handleUpdateTransaction("mppg-hw", response.body, "0189F9820185DFDF540A9070020B536EC0000017DFDF550182DFDF250742353336454330FA8201637082015FDFDF530100DFDF4D273B343234363331303030343030373533393D30303030303030303030303030303030303030303FDFDF520106F8820126DFDF59820108452CC1FA16291AA601DC3157699033B8FCD6B7C85AC431364274841A50E53AF283105DC673D73312A20609398551FBF0B68BEBB333D1C28F962D8E765C7B5652BD832DCCCBE7ECEC91AC1E4A998CD8D5018F699B90E4A7A7485945F6D005C08C6ED1F24C7374F7BD00782A1EE0E4387AE651DB1DEAEACD448B7BFEB8D6E0DDDB3F8C1C9D3B90D79CDCF642C9B59D6D871A7D92DE6D5B51267AA9A450BEA6C0B622C78A11D28BC076F91CBE518A835FCDF9D71769241582F08EA12791CD023FAEDFA976CC44B674176DAF18DEDCB73E5005B780F7E532016F8FA25B712850AC06EB90830227B5726B9E2C6F843E2604B2778E9B5D9AC9B828179B38CF8DCAE2BF9461576AC3C8C4FADFDF560A9070020B536EC0000017DFDF570180DFDF5801020000000000B0602953");
  };

  const checkIsTipAfter = () => {
    if (isCurrentTip && (booking.status === bookingStatusList.success || booking.status === bookingStatusList.done) && booking.paymentDetails.depositAmounts.paymentAmount === booking.paymentDetails.depositAmounts.tip) {
      return false;
    }
    return true;
  }


  /**
* Fetches and updates split payment details for a booking.
*/
  const fetchSplitPaymentDetails = async () => {
    // Set the submitting state to true to indicate that fetching split details is in progress and make the payment status text show a loading icon
    // setFetchingDetails(true);
    try {
      // Fetch split payment details using the provided parameters
      const customerList = await Asf.user.getSplitCustomerList({ bookingId: booking.bookingId, itemId: booking.itemId, outletId: booking.outletId });

      // Update Redux with the fetched split payment details      
      // remove gc or any other transactions & dispatch filtered customer list
      updateSplitDetails(Utils.filterSplitPersonList(customerList.data));

    } catch (error) {
      // Log errors related to fetching split payment details
      console.error("Error fetching split payment details:", error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }

    // Set the submitting state back to false after the operation is complete
    // setFetchingDetails(false);
  };


  /**
* Updates the split payment details in the Redux store based on the provided splitDetail.
*
* @param {Object} splitDetail - The split payment details fetched.
*/
  const updateSplitDetails = (splitDetail: any) => {
    try {
      // get updated split details with calculated keys
      const updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitDetail));

      // Find the index of the current customer in the list based on transId
      let currentIndex = -1;
      if (currentPerson) {
        currentIndex = updatedSplitDetail.splitPayments.findIndex((cust: any) => cust.transId === currentPerson.transId);
      }

      // Check if the index is valid
      if (currentIndex !== -1) {
        dispatch(setCurrentPerson(updatedSplitDetail.splitPayments[currentIndex]));
      }

      // set currentsplit to true, if split not yet paid
      if (!updatedSplitDetail.isTotalAmountPaid) {
        dispatch(setCurrentSplit(true));
      } else {
        dispatch(setCurrentPerson({})); //fix 1896
      }

      //Dispatch CurrentSplitId
      const id = Utils.getCurrentSplitId(updatedSplitDetail.splitPayments);
      dispatch(setCurrentSplitId(id));

      // Dispatch the updated split payment details to the Redux store
      dispatch(setSplitPayDetails(updatedSplitDetail));

    } catch (error) {
      // Log errors related to updating split payment details
      console.error("Error in updating Split Details Redux:", error);
      dispatch(setCurrentPerson({}));
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  };


  {/**This method is to initiate EMV card payment process */ }
  const handleProcessPayment = async (arqcdata: any) => {
    // console.log('handleProcessPayment:outletPaymentDetails', payment, payableAmount);
    let payableAmt = getPayableAmount();
    const amount1 = payableAmt * 100;
    const amount = Utils.getRoundedPrice(amount1, 2);
    // alert(`AMOUNT PAYABLE = ${amount}`);
    // for dev testing
    // const amount = 100;
    let errMsg = "";
    try {
      if (!booking?.outletId || !booking?.businessId) {
        throw new Error("Error: Missing outlet or business details.");
      }
      if (amount === null || amount === undefined || amount < 0 || amount === 0) {
        throw new Error("Please try again later!");
      }
      const request = {
        bookingId: booking.bookingId,
        outletId: booking.outletId,
        businessId: booking.businessId,
        "request": [{
          "AdditionalRequestData": [{
            "key": "String content",
            "value": "String content"
          }],
          // "Authentication": {
          //   "CustomerCode": payment.custCode ? payment.custCode : "",
          //   "Password": payment.password ? payment.password : "",
          //   "Username": payment.username ? payment.username : ""
          // },
          "Authentication": {
            "CustomerCode": "",
            "Password": "",
            "Username": ""
          },
          "CustomerTransactionID": nanoid(),
          "DataInput": {
            "Data": arqcdata,
            "DataFormatType": 0,
            "EncryptionInfo": {
            },
            "IsEncrypted": true,
            "PaymentMode": 2
          },
          "TransactionInput": {
            "Amount": amount,
            "ProcessorName": "Rapid Connect v3 - Production",
            "TransactionInputDetails": [{
              "key": "",
              "value": ""
            }],
            "TransactionType": 1,
            "ReferenceAuthCode": "",
            "ReferenceTransactionID": ""
          }
        }]
      };

      // open a popup to ask user if he wants to copy EMV transaction payload data
      // setCopyDialogMsg("Do You want to copy EMV Transaction Payload Request Data?");
      // setCopyData(JSON.stringify(request));
      // setOpenCopyDialog(true);

      const response = await Asf.user.emvTransaction(request);
      console.log("response", response);
      if (response && response.body && response.body.MPPGv4WSFault && response.body.MPPGv4WSFault !== null) {
        throw new Error(response.body.MPPGv4WSFault.FaultReason ? response.body.MPPGv4WSFault.FaultReason : 'Something is Wrong');
      } else if (response && response.body && response.body.TransactionOutput && response.body.TransactionOutput.IsTransactionApproved === false) {
        throw new Error("Transaction Declined");
      } else if (response && response.body && response.body.TransactionOutput && response.body.TransactionOutput.IsTransactionApproved) {
        // show confirmation popup 
        setShowPopup({
          type: "success",
          message: "Transaction Approved",
          isOpen: true,
        });

        // open a popup to ask user if he wants to copy EMV transaction payload data
        // setCopyDialogMsg("Do You want to copy EMV Transaction Response Data?");
        // setCopyData(JSON.stringify(response));
        // setOpenCopyDialog(true);

        // update payment details in database          
        handleUpdateTransaction(response.body, arqcdata, request);
      }
    } catch (error) {
      console.log("error", error);
      errMsg = error ? error.message : "Unknown error";
      setShowPopup({
        type: "error",
        message: errMsg,
        isOpen: true,
      });

      resetPayment();
    }
  };

  {/**This method is used to get Token */ }
  const getEMVToken = (data) => {
    let responseData = data && data.DataOutput && data.DataOutput.AdditionalOutputData ? data.DataOutput.AdditionalOutputData : undefined;
    if (responseData && responseData.length) {
      const tokenIndex = responseData.findIndex((idx) => (idx.key === mppgKeys[4]));
      if (tokenIndex !== -1) {
        return responseData[tokenIndex].value;
      }
    }
  };

  {/**This method is used to get Masked Card Details */ }
  const getEMVDetails = (data) => {
    let cardData = { dataMasked: "", cardType: "" };
    let responseData = data && data.DataOutput && data.DataOutput.AdditionalOutputData ? data.DataOutput.AdditionalOutputData : undefined;
    if (responseData && responseData.length) {
      const dataMaskedIndex = responseData.findIndex((idx) => (idx.key === mppgKeys[5]));
      if (dataMaskedIndex !== -1) {
        cardData.dataMasked = responseData[dataMaskedIndex].value;
      }
      const cardTypeIndex = responseData.findIndex((idx) => (idx.key === mppgKeys[6]));
      if (cardTypeIndex !== -1) {
        cardData.cardType = responseData[cardTypeIndex].value;
      }
    }
    return cardData;
  };

  {/** This method is to update transaction details */ }
  const handleUpdateTransaction = async (data: any, arqc: any, req: any) => {
    // const tempBooking = JSON.parse(JSON.stringify(booking));
    let bookingData1;
    if (isCurrentSplit) {
      let response = await Asf.user.getBookingDetail(
        booking.userId,
        booking.bookingId,
        booking.itemId
      );
      console.log('response', response);
      bookingData1 = Array.isArray(response.booking) ? response.booking[0] : response.booking;
    }
    const tempBooking = JSON.parse(JSON.stringify(bookingData1 && Object.keys(bookingData1).length ? bookingData1 : booking));
    if (promoResponse.depositAmounts && tempBooking.paymentDetails.depositAmounts.tip) {
      promoResponse.depositAmounts.tipTotal = tempBooking.paymentDetails.depositAmounts.tipTotal;
      promoResponse.depositAmounts.grandTotalWTip = tempBooking.paymentDetails.depositAmounts.grandTotalWTip;
      promoResponse.depositAmounts.tip = tempBooking.paymentDetails.depositAmounts.tip;
      promoResponse.depositAmounts.paymentAmount = data && data.TransactionOutput && data.TransactionOutput.AuthorizedAmount ? (data.TransactionOutput.AuthorizedAmount) / 100 : tempBooking.paymentDetails.depositAmounts.paymentAmount;
    }
    tempBooking.paymentDetails.depositAmounts = promoResponse.depositAmounts ? JSON.parse(JSON.stringify(promoResponse.depositAmounts)) : tempBooking.paymentDetails.depositAmounts;
    tempBooking.paymentDetails.depositAmounts.paymentAmount = data && data.TransactionOutput && data.TransactionOutput.AuthorizedAmount ? (data.TransactionOutput.AuthorizedAmount) / 100 : tempBooking.paymentDetails.depositAmounts.paymentAmount;
    // alert(tempBooking.paymentDetails.depositAmounts.paymentAmount);
    // handle paidamount, pool amount and refundable amount (refactor changes)
    // set paid and pool amount if splitting for person (overwriting earlier set amounts)
    if (isCurrentSplit) {
      tempBooking.paymentDetails.depositAmounts.paidAmount = parseFloat((bookingData1.paymentDetails.depositAmounts.paidAmount + currentPerson.splitAmt).toFixed(2));
      tempBooking.paymentDetails.depositAmounts.poolAmount = parseFloat((tempBooking.paymentDetails.depositAmounts.poolAmount + currentPerson.splitAmt).toFixed(2));
    } else {
      let prevPoolAmount = tempBooking.paymentDetails.depositAmounts.poolAmount ? tempBooking.paymentDetails.depositAmounts.poolAmount : 0;
      tempBooking.paymentDetails.depositAmounts.poolAmount = Utils.getRoundedPrice(prevPoolAmount + tempBooking.paymentDetails.depositAmounts.paymentAmount, 2);
      let refundValue = Utils.getRefundAmount2(tempBooking.paymentDetails.depositAmounts, tempBooking.paymentDetails.depositDetails);
      tempBooking.paymentDetails.depositAmounts.refundableAmount = Utils.getRoundedPrice(refundValue.refundableAmount, 2);
      if (!tempBooking.paymentDetails.depositAmounts.refundableAmount) tempBooking.paymentDetails.depositAmounts.refundableAmount = 0;
    }
    // update transaction according to EMV details
    tempBooking.paymentDetails.transactionDetails = {};
    tempBooking.paymentDetails.transactionDetails.customerTransId = data && data.CustomerTransactionID ? data.CustomerTransactionID : "";
    tempBooking.paymentDetails.transactionDetails.magTransID = data && data.MagTranID ? data.MagTranID : "";
    tempBooking.paymentDetails.transactionDetails.transactionId = data && data.TransactionOutput && data.TransactionOutput.TransactionID ? data.TransactionOutput.TransactionID : "";
    if (tempBooking.paymentDetails.status && !isCurrentSplit) {
      tempBooking.paymentDetails.depositAmounts.balance = 0;
    }
    tempBooking.paymentDetails.status = data && data.TransactionOutput && data.TransactionOutput.IsTransactionApproved ? data.TransactionOutput.IsTransactionApproved : "";
    tempBooking.paymentDetails.transactionDetails.token = getEMVToken(data);
    tempBooking.paymentDetails.transactionDetails.authentication = req.request[0].Authentication;
    tempBooking.paymentDetails.transactionDetails.cardDetails = getEMVDetails(data);
    tempBooking.paymentDetails.depositAmounts.paidAmount = isCurrentSplit ? tempBooking.paymentDetails.depositAmounts.paidAmount : Utils.getRoundedPrice((tempBooking.paymentDetails.depositAmounts.paidAmount + tempBooking.paymentDetails.depositAmounts.paymentAmount), 2);
    tempBooking.paymentDetails.paymentMethod = "emv";
    tempBooking.paymentDetails.paymentType = paymentType;
    tempBooking.paymentDetails.transactionDetails.custId = getCustId();
    tempBooking.paymentDetails.transactionDetails.arqcData = arqc;
    // support to mutiple item in cart
    tempBooking.paymentDetails.itemId = tempBooking.itemId;
    // alert(`hardware transaction created!`);

    // dispatch booking detail if split payment is true
    if (isCurrentSplit) {
      dispatch(setBookingDetail(tempBooking));
    }

    updateBookingPayment(tempBooking.paymentDetails);
  };

  {/**This method is to update booking's payment details */ }
  const updateBookingPayment = async (payment: any) => {
    try {
      const paymentResp = JSON.parse(JSON.stringify(payment));

      // update payment amount if split payment is true
      if (isCurrentSplit) {
        paymentResp.depositAmounts.paymentAmount = currentPerson && currentPerson.splitAmt ? currentPerson.splitAmt : 0;
      }
      // update gc values accoring to gc applied in current transaction
      paymentResp.isGiftCardApplied = gcDetails.isCurrentlyApplied;
      paymentResp.depositAmounts.isGiftCardApplied = gcDetails.isCurrentlyApplied;
      const response = await Asf.user.updatePayment({ paymentDetails: [paymentResp], isWaitList: booking.isWaitList ? booking.isWaitList : false, upFrontSplit: isCurrentSplit ? (splitPayDetails.upFrontSplit ? splitPayDetails.upFrontSplit : currentPerson.upFrontSplit) : undefined, splitPayment: isSplit, transId: currentPerson.transId, tipPayment: !checkIsTipAfter() ? true : false });
      console.log('response', response);
      if (response.status !== 200) {
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error'
        });
      } else {
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
        // disable payment tab once amount is paid
        handleBlockSwitch(true);
        // fetch latest booking details and update redux state
        let updatedBooking;
        if (isCurrentSplit) {
          await fetchSplitPaymentDetails();
        } else {
          updatedBooking = await getReservationDetails(booking);
          handleBookingDetails(updatedBooking);
        }
        // reset tip and split-tip redux
        dispatch(setCurrentTip(false));
        dispatch(setTipAmount(null));
        dispatch(setCurrentSplitTip(false));
        dispatch(setSplitTipAmount(null));
        // navigate to booking summary section if not split payment
        if (!isCurrentSplit) {
          navigateStepperTab('booking');
          // disable payment tab once amount is paid
          handleBlockSwitch(true);
        }
        setEMVTransactionApproved(true);

        setIsLoading(false);
      }
      resetPayment();
    } catch (error: any) {
      console.log('error', error);
      setIsLoading(false);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
      resetPayment();
    }
  };

  const getPayableAmount = () => {
    let payDetails: any = booking.paymentDetails;
    let payable;
    setbData(payDetails);
    // to support additional-guest/addon update payable amount
    if (payDetails && (payDetails.isExtraGuest || payDetails.isAddonUpdate)) {
      if (isSplit && currentPerson && Object.keys(currentPerson).length) {
        payable = currentPerson.splitAmt
        // setPayableAmount(currentPerson.splitAmt);
        console.log('split payable edit', currentPerson.splitAmt);
      } else {
        payable = payDetails.depositAmounts.paymentAmount;
        // setPayableAmount(payDetails.depositAmounts.paymentAmount);
        console.log('additional-guest/addon update payable amount', payDetails.depositAmounts.paymentAmount);
      }
    }
    //  to support gift card payable amount
    else if (gcDetails && gcDetails.isCurrentlyApplied) {
      payable = payDetails.depositAmounts.paymentAmount;
      // setPayableAmount(payDetails.depositAmounts.paymentAmount);
      console.log('gc payable', payDetails.depositAmounts.paymentAmount);
    }
    // to support promo code payable amount
    else if ((payDetails.depositAmounts.grandTotalWDiscount)) {
      if (isSplit && currentPerson && Object.keys(currentPerson).length) {
        payable = currentPerson.splitAmt;
        // setPayableAmount(currentPerson.splitAmt);
        console.log('promo split payable', currentPerson.splitAmt);
      } else if (payDetails.status && payDetails.depositAmounts.balance) {
        payable = isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance;     // iterated payment
        // setPayableAmount(payDetails.depositAmounts.balance);  // iterated payment
        console.log('promo payable 2nd', isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance);
      } else {
        payable = payDetails.depositAmounts.paymentAmount;
        // setPayableAmount(payDetails.depositAmounts.paymentAmount);  // 1st payment
        console.log('promo payable 1st', payDetails.depositAmounts.paymentAmount);
      }
    }
    // to support normal cases
    else {
      if (payDetails.status) {     // iterated payment
        if (isSplit && currentPerson && Object.keys(currentPerson).length) {
          payable = currentPerson.splitAmt;
          // setPayableAmount(currentPerson.splitAmt);
          console.log('split payable 1st', currentPerson.splitAmt);
        } else if (payDetails.depositDetails.upfrontDepositAmount === 0 && !payDetails.depositAmounts.paidAmount && isFullPay) {   // 0 upfront balance pay
          payable = isCurrentTip ? payDetails.depositAmounts.grandTotalWTip : payDetails.depositAmounts.grandTotalWAddon;
          // setPayableAmount(payDetails.depositAmounts.grandTotalWAddon)
          console.log('normal payable 2nd  0 upfront balance pay', isCurrentTip ? payDetails.depositAmounts.grandTotalWTip : payDetails.depositAmounts.grandTotalWAddon);
        } else {
          payable = isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance;
          // setPayableAmount(payDetails.depositAmounts.balance);
          console.log('normal payable 2nd', isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance);
        }
      } else {

        // to support split payment
        if (isSplit && currentPerson && Object.keys(currentPerson).length) {
          payable = currentPerson.splitAmt;
          // setPayableAmount(currentPerson.splitAmt);
          console.log('split payable 1st', currentPerson.splitAmt);
        } else {
          payable = payDetails.depositAmounts.paymentAmount;
          // setPayableAmount(payDetails.depositAmounts.paymentAmount);  // 1st payment
          console.log('normal payable 1st', payDetails.depositAmounts.paymentAmount);
        }
      }
    }

    // return payable amount
    return Utils.getRoundedPrice(payable, 2);
  };

  return (
    <>
      {/* <Button onClick={requestSmartCard} type="button">Pay Via Hardware</Button> */}
      <ConfirmDialogNew
        cancelText="Cancel"
        color="error"
        okText="OK"
        open={isDialogOpen}
        title="Could not read card"
        handleClose={() => setIsDialogOpen(false)}
        handleOk={() => setIsDialogOpen(false)}
        icon
      >
        <Typography>Please swipe the card again</Typography>
      </ConfirmDialogNew>
      {/* <ConfirmDialogNew
        color="error"
        okText="OK"
        open={isBroserDialogOpen}
        title="Hardware Payment Not Supported"
        handleOk={() => cancelTransaction()}
        icon
      >
        <Typography>Please ensure you are using Magneflex Browser to make payment via Magnesa Hardware Device</Typography>
      </ConfirmDialogNew> */}
      <ConfirmDialogNew
        cancelText="No"
        color="success"
        okText="Copy to Clipboard"
        open={isCopyDialogOpen}
        title="Copy Data to Clipboard"
        handleClose={() => setOpenCopyDialog(false)}
        handleOk={() => copyDataToClipboard()}
      // icon
      >
        <Typography>{copyDialogMsg}</Typography>
      </ConfirmDialogNew>
      {/* <div style={{ color: '#ff0000' }}>{payment && !payment.custCode ? `Payment configuration not found` : null}</div> */}
    </>
  );
};

export default EMVTransaction;
