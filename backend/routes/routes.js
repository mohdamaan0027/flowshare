import express from "express";
import {
  checkUser,
  uploadData,
  reloadData,
  shareData,
  further,
  clearShare,
  getName,
  setName,
  setMode,
  checkSearch
} from "../controllers/controller.js";
import { upload } from "../upload.js";

const router = express.Router();

// dashboard functionallity ------>

router.post("/checkUser", checkUser);
router.post("/upload-data", upload.single("file"), uploadData);

// file management functionallity here ------->

router.post("/reloadData", reloadData);

router.post("/share-data", shareData);

router.post("/further", further);

router.post("/clearShare", clearShare);

router.post("/getName", getName);

router.post("/setName", setName);

router.post('/setMode', setMode);

// search functionallity goes here ----->

router.post('/checkSearch', checkSearch)

export default router;
