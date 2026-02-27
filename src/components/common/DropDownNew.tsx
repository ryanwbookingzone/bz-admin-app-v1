import { useState, useRef, useEffect } from 'react';
import type { FC } from 'react';
import {
  Button,
  Grow,
  MenuItem,
  MenuList,
  Paper,
  Popper,
  ButtonGroup,
  ClickAwayListener
} from '@material-ui/core';
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';

const options = [
  'Active',
  'Inactive'
];

const CRMOptions = [
  'CRM Sync Enabled',
  'CRM Sync Disabled'
];

const DropDownNew: FC<any> = (props: any) => {
  const { status, value, onChange, color, isCRM } = props;
  const anchorRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(1);
  const menuList = isCRM ? CRMOptions : options;
  useEffect(() => {
    if (value === undefined) setSelectedIndex(1);
    else setSelectedIndex(value);
  });
  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
    console.log(status);
  };

  const handleClose = (event: Event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target as HTMLElement)) {
      return;
    }

    setOpen(false);
  };

  const handleMenuItemClick = (index: number) => {
    setSelectedIndex(index);
    setOpen(false);
    let newStatus = true;
    if (index === 0) newStatus = true;
    else newStatus = false;
    onChange(newStatus);
  };

  return (
    <>
      <ButtonGroup
        ref={anchorRef}
        variant="contained"
        color={color}
      >
        <Button color={color}>
          {isCRM ? CRMOptions[selectedIndex] : options[selectedIndex]}
        </Button>
        <Button
          onClick={handleToggle}
          size="small"
          sx={{ backgroundColor: `${color}.dark` }}
        >
          <ArrowDropDownIcon />
        </Button>
      </ButtonGroup>
      <Popper
        anchorEl={anchorRef.current}
        open={open}
        transition
      >
        {({ TransitionProps, placement }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin:
                placement === 'bottom'
                  ? 'center top'
                  : 'center bottom'
            }}
          >
            <Paper>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList id="split-button-menu">
                  {menuList.map((option, index) => (
                    <MenuItem
                      disabled={index === 2}
                      key={option}
                      onClick={() => handleMenuItemClick(index)}
                      selected={index === selectedIndex}
                      color="green"
                    >
                      {option}
                    </MenuItem>
                  ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </>
  );
};

export default DropDownNew;
