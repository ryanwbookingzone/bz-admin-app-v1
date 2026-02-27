import React, { FC, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, TextField, DialogContentText, DialogTitle, Radio, Divider, FormControl, FormControlLabel, FormHelperText, FormLabel, RadioGroup, Typography } from "@material-ui/core";
import { Link as RouterLink } from 'react-router-dom';



const DeleteCodesDialog = (props) => {
    // const { handleClickOpen } = props;
    const [value, setValue] = React.useState('');
    const [error, setError] = React.useState(false);
    const [helperText, setHelperText] = React.useState('Choose wisely');

    const handleRadioChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setValue((event.target as HTMLInputElement).value);
        setHelperText(' ');
        setError(false);
    };
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
    };
    const [open, setOpen] = React.useState(false);
    const [selectedValue, setSelectedValue] = React.useState('a');

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedValue(event.target.value);
    };
    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    return (
        <div>
            {/* <Button variant="outlined" onClick={handleClickOpen}>
            </Button> */}
            <Dialog open={props.openDeletecodeDialog}>
                <DialogContent>
                    <DialogContentText>
                        <Typography
                            color="textSecondary"
                            variant="subtitle1"
                        // fontWeight="Bold"
                        >
                            Do you want to delete this code?
                        </Typography>
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Divider />
                    <Button variant="contained" component={RouterLink}
                        to="/app/promocode">No</Button>
                    <Button type="submit" variant="outlined" component={RouterLink}
                        to="/app/promocode">Yes</Button>
                </DialogActions>
            </Dialog>
        </div>
    )
}
export default DeleteCodesDialog;