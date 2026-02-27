import * as React from 'react';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import { IconButton, Menu, MenuItem } from '@material-ui/core';

const options = [
  {key: 'cancel', value: 'Cancel Booking'}
];

const ITEM_HEIGHT = 48;

export default function BookingMenu(props: any) {
  const { handleCancel } = props;
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleOptions = (option: string) => {
    if (option === 'cancel') {
      handleCancel(true);
    }
  };

  return (
    <div>
      <IconButton
        aria-label="more"
        id="long-button"
        aria-controls={open ? 'long-menu' : undefined}
        aria-expanded={open ? 'true' : undefined}
        aria-haspopup="true"
        onClick={handleClick}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id="long-menu"
        MenuListProps={{
          'aria-labelledby': 'long-button',
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
            style: {
              maxHeight: ITEM_HEIGHT * 4.5,
              width: '20ch',
              color: "red"
          },
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.key} selected={option.value === 'Pyxis'} onClick={() => handleOptions(option.key)}>
            {option.value}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
