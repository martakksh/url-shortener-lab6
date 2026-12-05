import { Router } from 'express';
import {
  createLink,
  getAllLinks,
  getLinkByCode,
  updateLink,
  deleteLink,
} from '../controllers/linksController.js';

const router = Router();

router.post('/', createLink);
router.get('/', getAllLinks);
router.get('/:code', getLinkByCode);
router.patch('/:code', updateLink);
router.delete('/:code', deleteLink);

export default router;
