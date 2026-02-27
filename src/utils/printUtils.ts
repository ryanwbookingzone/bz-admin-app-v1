import moment from "moment";

// export const printerUrl = "https://10.0.0.70/StarWebPRNT/SendMessage";
export const papertype = "normal";

{/** This method is to check if outlet is configured with printer settings */ }
export const checkPrinterConfig = (outletDetail: any) => {
  if (outletDetail && Object.keys(outletDetail).length && outletDetail.printerConfig) {
    if (outletDetail.printerConfig && outletDetail.printerConfig.isPrintReceipt && outletDetail.printerConfig.url) {
      return true;
    }
  }
  return false;
};

// this method is to apply padding
export const addPadder = (text: string, padder: number, align: 'left' | 'center' | 'right') => {
  const textLength = text.length;
  if (align === 'center') {
    const defaultPadder = 4;
    return ' '.repeat(defaultPadder) + text + ' '.repeat(defaultPadder);
  } else {
    if (textLength < padder) {
      const padderLength = padder - textLength;
      if (align === 'right') {
        return ' '.repeat(padderLength) + text;
      } else if (align === 'left') {
        return text + ' '.repeat(padderLength);
      }
    }
  }
  return text;
};

// this method is to format price
const moneyFormatter = () => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  });
};

{/** This method is to build the invoice layout */ }
export const getPrinterLayout = (orderDetails: any, outletDetails: any, isCashDrawerControl: boolean) => {
  var builder = new window["StarWebPrintBuilder"];
  let request = "";

  request += builder.createInitializationElement();
  request += builder.createTextElement({ characterspace: 0 });
  // logo element
  request += builder.createAlignmentElement({ position: "center" });
  request += builder.createLogoElement({ number: 1 });
  request += builder.createTextElement({ data: "\n" });
  // title - outlet info
  if (outletDetails && Object.keys(outletDetails).length)
  request += builder.createTextElement({ emphasis: true, data: `${outletDetails.name}\n` });
  request += builder.createTextElement({ data: `${outletDetails.address.street}, ${outletDetails.address.city}, ${outletDetails.address.state}\n` });
  request += builder.createTextElement({ data: `${outletDetails.address.country}, ${outletDetails.address.zip}\n` });
  request += builder.createTextElement({ data: `Phone: ${outletDetails.phone}\n` });
  request += builder.createTextElement({ data: `Email: ${outletDetails.email}\n` });
  // header - order date & time
  request += builder.createAlignmentElement({ position: "center" });
  request += builder.createRuledLineElement({ thickness: "medium", width: 500 });
  request += builder.createTextElement({ data: "\n" });
  request += builder.createAlignmentElement({ position: "left" });
  request += builder.createTextElement({ data: `Date: ${moment(orderDetails.createdDate).format('MM/DD/YYYY hh:mm a')}\n` });
  // header - customer details
  if (orderDetails && orderDetails.customerDetails && Object.keys(orderDetails.customerDetails).length) {
    request += builder.createTextElement({ data: `Name: ${orderDetails.customerDetails.name ? orderDetails.customerDetails.name : "Guest User"}\n` });
    request += builder.createTextElement({ data: `Phone: ${orderDetails.customerDetails.phone ? orderDetails.customerDetails.phone : "NA"}\n` });
    request += builder.createTextElement({ data: `Email: ${orderDetails.customerDetails.email ? orderDetails.customerDetails.email : "NA"}\n` });
    request += builder.createTextElement({ data: `Booking Date: ${moment(orderDetails.date).format('MM/DD/YYYY hh:mm a')}\n` });
    request += builder.createTextElement({ data: `Payment Mode: ${orderDetails.paymentDetails && orderDetails.paymentDetails.paymentMethod}\n` });
    request += builder.createTextElement({ data: "\n" });
  }
  // body column layout
  request += builder.createAlignmentElement({ position: "left" });
  request += builder.createRuledLineElement({ thickness: "medium", width: 600 });
  request += builder.createTextElement({ data: `${addPadder("Item", 30, "left")} ${addPadder("Amt", 15, "right")}` });
  request += builder.createTextElement({ data: "\n" });
  request += builder.createRuledLineElement({ thickness: "medium", width: 600 });
  // body - order details
  request += builder.createAlignmentElement({ position: "left" });
  request += builder.createTextElement({ data: "\n" });
  // request += getOrderLayout(builder, request, orderDetails);
  // guest details
  const guestDetails = orderDetails.guests ? orderDetails.guests : undefined;
  if (guestDetails && Object.keys(guestDetails).length) {
    for (let index = 0; index < Object.keys(guestDetails).length; index++) {
      let element = guestDetails[index];
      request += builder.createTextElement({ data: `${addPadder(`${element.count} ${element.name} (${orderDetails.slot}${orderDetails.planType === "GAME" ? 'game' : 'hrs'}x${moneyFormatter().format(element.price)})`, 30, "left")} ${addPadder(moneyFormatter().format(element.amount).toString(), 15, "right")}\n` });
      // items included details
      if (element.itemsIncluded && Object.keys(element.itemsIncluded).length) {
        request += builder.createTextElement({ data: `${addPadder(`Items Included: `, 30, "left")}\n` });
        for (let idx = 0; idx < Object.keys(element.itemsIncluded).length; idx++) {
          let item = element.itemsIncluded[idx];
          // request += builder.createTextElement({ data: `${addPadder(`  ${element.count} ${item.name} (${item.timeFrame === "ALL" ? '1' : orderDetails.slot}x${moneyFormatter().format(item.price)})`, 30, "left")} ${addPadder(moneyFormatter().format(item.amount).toString(), 15, "right")}\n` });
          request += builder.createTextElement({ data: `${addPadder(`  ${element.count} ${item.name} (${orderDetails.slot}x${moneyFormatter().format(item.price)})`, 30, "left")} ${addPadder(moneyFormatter().format(item.amount).toString(), 15, "right")}\n` });
        }
      }
    };
  };

  // addon details
  const addonDetails = orderDetails.addonItems ? orderDetails.addonItems : undefined;
  if (addonDetails && Object.keys(addonDetails).length) {
    request += builder.createTextElement({ data: `${addPadder(`Addons: `, 30, "left")}\n` });
    for (let index = 0; index < Object.keys(addonDetails).length; index++) {
      let element = addonDetails[index];
      request += builder.createTextElement({ data: `${addPadder(`  ${element.count} ${element.name} (${orderDetails.slot}x${moneyFormatter().format(element.price ? element.price : element.basePrice)})`, 30, "left")} ${addPadder(moneyFormatter().format(element.amount).toString(), 15, "right")}\n` });
    }
  }

  // payment summary
  if (orderDetails.paymentDetails && orderDetails.paymentDetails.depositAmounts) {
    // request += getOrderPaymentLayout(builder, request, orderDetails);
    // subtotal
  request += builder.createTextElement({ emphasis: true, data: `${addPadder("Subtotal", 30, "left")} ${addPadder(moneyFormatter().format(orderDetails.paymentDetails.depositAmounts.baseAddonTotal).toString(), 15, "right")}\n` });
  // sales tax
  request += builder.createTextElement({ underline: false, data: `${addPadder("Tax", 30, "left")} ${addPadder(moneyFormatter().format(orderDetails.paymentDetails.depositAmounts.tax).toString(), 15, "right")}\n` });
  request += builder.createTextElement({ emphasis: true });
  // additional fees
  if (orderDetails.paymentDetails.processingFeeDetails && Object.keys(orderDetails.paymentDetails.processingFeeDetails).length && orderDetails.paymentDetails.processingFeeDetails.details) {
    const feeDetails = orderDetails.paymentDetails.processingFeeDetails.details;
    if (feeDetails && Object.keys(feeDetails).length) {
      for (let index = 0; index < Object.keys(feeDetails).length; index++) {
        let element = feeDetails[index];
        request += builder.createTextElement({ data: `${addPadder(element.name, 30, "left")} ${addPadder(moneyFormatter().format(element.feeWTax).toString(), 15, "right")}\n` });
      }
    };
  }
  request += builder.createRuledLineElement({ thickness: "medium", width: 600 });
  // total
  request += builder.createTextElement({ emphasis: true, data: `${addPadder("Total", 30, "left")} ${addPadder(moneyFormatter().format(orderDetails.paymentDetails.depositAmounts.grandTotalWAddon).toString(), 15, "right")}\n` });
  request += builder.createRuledLineElement({ thickness: "medium", width: 600 });
  request += builder.createTextElement({ data: `${addPadder("Received", 30, "left")} ${addPadder(moneyFormatter().format(orderDetails.paymentDetails.depositAmounts.paidAmount).toString(), 15, "right")}\n` });
  request += builder.createTextElement({ emhasis: true, data: `${addPadder("Balance", 30, "left")} ${addPadder(moneyFormatter().format(orderDetails.paymentDetails.depositAmounts.balance).toString(), 15, "right")}\n` });
  request += builder.createTextElement({ width: 1 });
  request += builder.createTextElement({ data: "\n" });
  }

  // footer text
  request += builder.createAlignmentElement({ position: "center" });
  request += builder.createTextElement({ data: "Thank you for coming. \n" });
  request += builder.createTextElement({ data: "We hope you'll visit again.\n" });
  request += builder.createTextElement({ data: "\n" });
  request += builder.createTextElement({ data: "\n" });
  request += builder.createBarcodeElement({ symbology: 'Code128', width: 'width2', height: 60, hri: true, data: `${orderDetails.bookingId.substring(1)}` });
  request += builder.createTextElement({ characterspace: 0 });

  // open cash drawer
  if (orderDetails && orderDetails.paymentDetails && orderDetails.paymentDetails.paymentMethod && orderDetails.paymentDetails.paymentMethod === 'cash') {
    console.log("cash drawer open initiated...");
    request += builder.createPeripheralElement({ channel: 1, on: 600, off: 600 });
  }

  return request;
};

{/** This method is to check error/success and return message */ }
export const sendMessage = (request: any, printerUrl: string) => {

  var trader = new window["StarWebPrintTrader"];
  trader.url = printerUrl;
  trader.papertype = papertype;
  console.log('trader', trader);

  // StarWebPrintTrader({ url: printerUrl, papertype: papertype });

  trader.onReceive = function (response: any) {
    var msg = "- onReceive -\n\n";

    msg += "TraderSuccess : [ " + response.traderSuccess + " ]\n";
    msg += "TraderStatus : [ " + response.traderStatus + ",\n";

    if (trader.isCoverOpen({ traderStatus: response.traderStatus })) {
      msg += "\tCoverOpen,\n";
    }
    if (trader.isOffLine({ traderStatus: response.traderStatus })) {
      msg += "\tOffLine,\n";
    }
    if (
      trader.isCompulsionSwitchClose({ traderStatus: response.traderStatus })
    ) {
      msg += "\tCompulsionSwitchClose,\n";
    }
    if (trader.isEtbCommandExecute({ traderStatus: response.traderStatus })) {
      msg += "\tEtbCommandExecute,\n";
    }
    if (
      trader.isHighTemperatureStop({ traderStatus: response.traderStatus })
    ) {
      msg += "\tHighTemperatureStop,\n";
    }
    if (
      trader.isNonRecoverableError({ traderStatus: response.traderStatus })
    ) {
      msg += "\tNonRecoverableError,\n";
    }
    if (trader.isAutoCutterError({ traderStatus: response.traderStatus })) {
      msg += "\tAutoCutterError,\n";
    }
    if (trader.isBlackMarkError({ traderStatus: response.traderStatus })) {
      msg += "\tBlackMarkError,\n";
    }
    if (trader.isPaperEnd({ traderStatus: response.traderStatus })) {
      msg += "\tPaperEnd,\n";
    }
    if (trader.isPaperNearEnd({ traderStatus: response.traderStatus })) {
      msg += "\tPaperNearEnd,\n";
    }

    msg +=
      "\tEtbCounter = " +
      trader
        .extractionEtbCounter({ traderStatus: response.traderStatus })
        .toString() +
      " ]\n";

    console.log(msg);
  };

  trader.onError = function (response: any) {
    var msg = "- onError -\n\n";

    msg += "\tStatus:" + response.status + "\n";

    msg += "\tResponseText:" + response.responseText + "\n\n";

    msg += "Do you want to retry?\n";

    console.log(msg);
    console.log(msg);
  };

  trader.sendMessage({ request: request });
};

{/** This method prints the invoice */ }
export const StarWebBuilderLayout = (orderDetails: any, outletDetails: any) => {
  if (outletDetails && outletDetails.printerConfig) {
    const url = outletDetails.printerConfig.url;
    const printerUrl = `https://${url}/StarWebPRNT/SendMessage`;
    const isCashDrawerControl = outletDetails.printerConfig.isCashDrawerControl;
    var builder = new window["StarWebPrintBuilder"];
    let request = "";
    request += builder.createPeripheralElement({
      channel: 1,
      on: 600,
      off: 600
    });
    request += builder.createInitializationElement();
    request += getPrinterLayout(orderDetails, outletDetails, isCashDrawerControl);
    request += builder.createCutPaperElement({ feed: true });
    request += sendMessage(request, printerUrl);
  }
};