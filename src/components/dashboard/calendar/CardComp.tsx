import React from "react";
import { CardEntry, StylesConfig, useTeConnect } from "@magensa/te-connect-react";
import { LoadingButton } from "@material-ui/lab";

const CardComp = (props: any) => {
  const { createPayment, getCurrentElements } = useTeConnect();
  const {btnText, isLoading, handleProcessToken, createPaymentClick, setErrorData, setShowError, showZipCode, setIsLoading} = props;

  const customStyles =  {
    base: {
        wrapper: {
            margin: '2rem',
            padding: '2rem'
        },
        variants: {
            inputType: 'outlined',
            inputMargin: 'dense'
        },
       backgroundColor: '#ff7961'
    }
}

  const clickHandler = async(e: any) => {
    let check = await createPaymentClick();
    if (!check) {
        return;
    }
    try {
        const elements = getCurrentElements();
        const teConnectResponse = await createPayment(elements);
        console.log('result:', teConnectResponse);
        if (teConnectResponse.error) {
          setIsLoading(false);
          setErrorData({
            title: 'Payment error',
            body: JSON.stringify(teConnectResponse.error)
          })
          setShowError(true);
        } else {
            handleProcessToken(teConnectResponse);
        }
    }
    catch(err) {
        console.error(err);
        // setCardPayError();
        setErrorData({
          title: 'Payment error',
          body: err
        })
        setShowError(true);
    }
  }

  return (
    <div style={{ height: `${showZipCode ? '350px': '250px'}`, width: '300px' }}>
      <CardEntry/>
      <LoadingButton
            // fullWidth
            color="primary"
            variant="contained"
            onClick={clickHandler}
            pending={isLoading}
            type="button"
            sx={{ bottom: 0, position: 'absolute', width: '90%', ml: 0, right: '20px' }}
          >
            {btnText}
          </LoadingButton>
    </div>
  );
};

export default CardComp;