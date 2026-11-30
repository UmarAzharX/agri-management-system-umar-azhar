const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const { Op } = require('sequelize');
const { Buyer, Crop, Activity, sequelize } = require('../models/associations');
const { ok, fail } = require('../utils/response');
const directory = path.join(__dirname, '../public/Images');
const read = require('../utils/crudFactory')(Buyer, 'buyer', { include: [Crop] });
exports.getAll = read.getAll;
exports.getOne = read.getOne;

function invalid(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
async function removePhoto(url) {
  if (url) await fs.rm(path.join(directory, path.basename(url)), { force: true });
}
async function save(req, res, action) {
  let newPhoto;
  let oldPhoto;
  try {
    const data = await sequelize.transaction(async transaction => {
      const id = req.params.id;
      const row = id && await Buyer.findByPk(id, { transaction, lock: true });
      if (id && !row) invalid('Buyer not found', 404);
      let result;
      if (action === 'delete') {
        oldPhoto = row.photoUrl;
        await row.destroy({ transaction });
        result = { id };
      } else {
        const { name, cnic, cropId, quantity, date, saleAmount } = { ...row?.toJSON(), ...req.body };
        if (!/^[A-Za-z ]{3,}$/.test(name || '')) invalid('Enter a buyer name of at least three letters');
        if (!/^\d{5}-\d{7}-\d$/.test(cnic || '')) invalid('Use CNIC format 12345-1234567-1');
        if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) invalid('Quantity must be positive');
        const crop = await Crop.findByPk(cropId, { transaction, lock: true });
        if (!crop) invalid('Crop not found', 404);
        const where = { cropId };
        if (id) where.id = { [Op.ne]: id };
        const sold = await Buyer.sum('quantity', { where, transaction }) || 0;
        if (Number(quantity) > Number(crop.harvestQty) - sold) invalid('Quantity exceeds available stock');
        let photoUrl = row?.photoUrl;
        if (req.file) {
          const bytes = req.file.buffer;
          const png = bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));
          const jpeg = bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex'));
          if (!(png || jpeg)) invalid('Upload a JPG or PNG image');
          newPhoto = '/images/' + randomUUID() + (png ? '.png' : '.jpg');
          await fs.writeFile(path.join(directory, path.basename(newPhoto)), bytes);
          oldPhoto = photoUrl;
          photoUrl = newPhoto;
        }
        if (!photoUrl) invalid('Buyer photo is required');
        const values = { name, cnic, cropId, quantity, date, photoUrl, saleAmount: saleAmount === "" ? null : saleAmount };
        result = row ? await row.update(values, { transaction }) : await Buyer.create(values, { transaction });
      }
      await Activity.create({ user: req.user.username, action, entity: 'buyer', entityId: result.id }, { transaction });
      return result;
    });
    newPhoto = undefined;
    await removePhoto(oldPhoto);
    return ok(res, data, 'Buyer record saved', action === 'add' ? 201 : 200);
  } catch (error) {
    await removePhoto(newPhoto);
    if (error.name === 'SequelizeUniqueConstraintError') return fail(res, 'This CNIC is already registered', 409);
    return fail(res, error.message, error.status || 400);
  }
}
exports.create = (req, res) => save(req, res, 'add');
exports.update = (req, res) => save(req, res, 'edit');
exports.remove = (req, res) => save(req, res, 'delete');
