import React, { FC, useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent } from '@material-ui/core';
import Check from "src/icons/Check";
import X from 'src/icons/X';

interface PopupProps {
    isOpen: boolean;
    type: string;
    message?: string;
    setShowPopup?: any;
};

const Popup:FC<PopupProps> = ({ isOpen, type="success", message, setShowPopup }) => {
    const [showEmvPopup, setShowEmvPopup] = useState(false);

    useEffect(() => {
        setShowEmvPopup(isOpen);
        if(isOpen) {
            setTimeout(() => {
                setShowEmvPopup(false);
                setShowPopup({
                    type: "error",
                    message: '',
                    isOpen: false,
                      });
            }, 3000);
        }
    }, [isOpen]);

    return (
        <Dialog open={showEmvPopup} maxWidth="sm" fullWidth={true}>
            <DialogTitle>Manual Credit/Debit</DialogTitle>
            <DialogContent sx={{ fontSize: "60px", display: "flex", justifyContent: "center" }}>
                <div style={{ display: "flex", alignItems: "center", flexDirection: "column" }}>
                    <div style={{ backgroundColor: type === "success" ? "green" : "red", borderRadius: "50%", display: "flex", width: "fit-content" }}>
                        {type === "success" ? <Check fontSize='inherit'/> : <X fontSize='inherit'/>}
                    </div>
                    <div style={{ marginTop: 20, fontSize: "18px", fontWeight: "bold" }}>{type === "success" ? "Payment Successful" : "Payment Failed"}</div>
                    <div style={{ fontSize: "14px" }}>{message}</div>
                </div>
            </DialogContent>
        </Dialog>
    )
};

export default Popup;