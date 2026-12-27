import { whoami } from '../services/auth.js';
import * as cards from '../services/cards.js';

export const requireOwner = async (req, res, next) => { req.card = await cards.own(req.params.id, req.get('x-edit-key'), await whoami(req.get('authorization'), 'user')); next(); };
export const create = async (req, res) => res.status(201).json(await cards.create(req.body));
export const read = (req, res) => res.json(cards.read(req.card));
export const save = async (req, res) => res.json(await cards.save(req.card, req.body ?? {}));
export const remove = async (req, res) => res.json(await cards.removeOwn(req.card));
export const addImage = async (req, res) => res.status(201).json(await cards.addImage(req.card, req.body));
export const publish = async (req, res) => res.json(await cards.publish(req.card, req.body));
export const replies = async (req, res) => res.json(await cards.replies(req.card));
export const open = async (req, res) => res.json(await cards.open(req.params.slug));
export const reply = async (req, res) => res.status(201).json(await cards.reply(req.params.slug, req.body));
