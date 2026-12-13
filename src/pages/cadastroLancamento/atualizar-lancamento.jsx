import {useState} from "react";
import {Box, Modal, Typography} from "@mui/material";

export default function AtualizarLancamento() {

  const [open, setOpen] = useState(false);
  const handleClose = () => setOpen(false);

  return (
    <div>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="form-dialog-title"
        aria-describedby="form-modal-description"
      >
        <Box>
          <Typography id="form-modal-description" sx={{ mt:2 }}>

          </Typography>
        </Box>

      </Modal>
    </div>
  )
}