import React, { FC, useEffect, useState } from "react";
import { Asf } from "src/services";
import { Typography, TextField, Grid, Button, Box } from "@material-ui/core";
import { LoadingButton } from "@material-ui/lab";
import './common.css';

interface NotesProps {
  booking: any;
  setShowNotes?: any;
  readonly?: boolean;
  updateBooking?: any;
  setBookingDetail?: any;
  isShowNotes: boolean;
}

const Notes: FC<NotesProps> = ({ booking, setShowNotes, readonly, updateBooking, setBookingDetail, isShowNotes = () => { } }) => {
  const [notes, setNotes] = useState("");
  const [noteLoading, setNoteLoading] = useState(false);
  const [showMore, setShowMore] = useState(false);
  let showMoreValue: any = localStorage.getItem('showMore');
  if (showMoreValue) {
    showMoreValue = showMoreValue === "true";
  }

  const handleSaveNotes = async () => {
    try {
      setNoteLoading(true);
      let notesRep = await Asf.user.saveNotes({
        update: {
          notes: notes
        },
        date: booking.date,
        outletId: booking.outletId,
        itemId: booking.itemId,
        bookingId: booking.bookingId,
        createdDate: booking.createdDate,
        bknTimestamp: booking.bknTimestamp ? booking.bknTimestamp : booking.start,
        region: booking.region,
        start: booking.start
      });
      if (notesRep.status === 200) {
        if (isShowNotes) {
          setShowNotes(false);
        }
        updateBooking(notes);
        const temp = JSON.parse(JSON.stringify(booking));
        temp.notes = notes;
        setBookingDetail(temp);
      }
      setNoteLoading(false);
    } catch (err) {
      console.log("err.message", err.message);
      setNoteLoading(false);
    }
  };

  useEffect(() => {
    if (booking && booking.notes) {
      setNotes(booking.notes);
    }
  }, [booking]);

  const handleShowMore = () => {
    if (showMoreValue) {
      setShowMore(false);
      localStorage.setItem('showMore', JSON.stringify(false));
      return;
    }
    const updatedValue = !showMore;
    setShowMore(updatedValue);
    localStorage.setItem('showMore', JSON.stringify(updatedValue));
  }

  return (
    <Box sx={{ 
      p: 2,
      mt: 2,
      bgcolor: 'background.default', 
      borderRadius: 1,
      width: '100%'
    }}>
      {readonly ? notes && (
        <Box 
          sx={{ 
            p: 3, 
            borderRadius: 1, 
            bgcolor: 'background.paper',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            width: '100%'
          }}
        >
          <Typography
            color="textPrimary"
            variant="subtitle1"
            className={showMore || showMoreValue ? "" : "text-truncate"}
            style={{ whiteSpace: "break-spaces" }}
          >
            Note:
            <br />
            {notes}
          </Typography>
          {notes.length > 80 && (
            <Button 
              onClick={handleShowMore}
              sx={{
                textTransform: 'none',
                color: 'primary.main',
                mt: 1
              }}
            >
              {showMore || showMoreValue ? "Hide" : "Show More"}
            </Button>
          )}
        </Box>
      ) : (
        <Box 
          sx={{ 
            p: 3, 
            borderRadius: 1, 
            bgcolor: 'background.paper',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            width: '100%'
          }}
        >
          <Typography color="textPrimary" variant="subtitle1" sx={{ mb: 2 }}>
            Add Notes
          </Typography>
          <TextField
            placeholder="Add Notes"
            multiline
            rows={2}
            maxRows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            fullWidth={true}
            variant="outlined"
          />
          <LoadingButton
            sx={{ 
              mt: 2,
              textTransform: 'none',
              borderRadius: 1
            }}
            variant="contained"
            color="primary"
            onClick={handleSaveNotes}
            pending={noteLoading}
          >
            Save Note
          </LoadingButton>
        </Box>
      )}
    </Box>
  );
};

export default Notes;
