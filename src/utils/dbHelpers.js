import util from 'util';
import { db } from '../../db/db.js'

export const dbAll = util.promisify(db.all.bind(db));
export const dbRun = util.promisify(db.run.bind(db));
export const dbGet = util.promisify(db.get.bind(db));