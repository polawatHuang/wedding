import * as cards from '../services/cards.js';
import * as game from '../services/game.js';

export const requireGuest = async (req, res, next) => { req.card = await cards.liveCard(req.params.slug); next(); };
const player = (req) => req.get('x-player');
export const owner = async (req, res) => res.json(await game.owner(req.card));
export const saveSetup = async (req, res) => res.json(await game.saveSetup(req.card, req.body));
export const act = async (req, res) => res.json(await game.act(req.card, req.body));
export const open = async (req, res) => res.json(await game.open(req.card));
export const join = async (req, res) => res.status(201).json(await game.join(req.card, req.body));
export const me = async (req, res) => res.json(await game.me(req.card, player(req)));
export const answer = async (req, res) => res.status(201).json(await game.answer(req.card, player(req), req.body));
export const bingo = async (req, res) => res.status(201).json(await game.bingo(req.card, player(req)));
