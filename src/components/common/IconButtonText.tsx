import React from 'react';
import Button from '@material-ui/core/Button';
import IconButton from '@material-ui/core/IconButton';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/styles';
import EditIcon from '@material-ui/icons/Edit';
import GiftCardIcon from '@material-ui/icons/CardGiftcard';
import PromoIcon from '@material-ui/icons/ConfirmationNumberOutlined';
import TipIcon from '@material-ui/icons/AttachMoney';
import SplitIcon from '@material-ui/icons/CallSplit';
import AdjustmentIcon from '@material-ui/icons/PriceChangeOutlined';

const useStyles = makeStyles((theme) => ({
  div: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  button: {
    borderRadius: "10px",
    marginLeft: "8px",
    marginTop: "4px",
    padding: "10px"
  },
  icon: {
    fontSize: '1.5rem', // Adjust the size as needed
  },
}));

const IconButtonWithText = (props: any) => {
  const { label, handleClick, icon, disabled, edit } = props;
  
  const classes = useStyles();

  // Function to render the appropriate icon based on the given icon key
  const renderIcon = (icon) => {
    switch (icon) {
      case 'gc':
        return <GiftCardIcon className={classes.icon} />;
      case 'promo':
        return <PromoIcon className={classes.icon} />;
      case 'split':
        return <SplitIcon className={classes.icon} />;
      case 'tip':
        return <TipIcon className={classes.icon} />;
      case 'ma':
        return <AdjustmentIcon className={classes.icon} />;
      default:
        return null; // You can provide a default icon or return null if no match found
    }
  };

  return (
    <Button type="button" variant="outlined" onClick={handleClick} disabled={disabled} className={classes.button}>
      <div className={classes.div}>
        {renderIcon(icon)}
        <Typography>{label}</Typography>
      </div>
    </Button>
  );
};

export default IconButtonWithText;
