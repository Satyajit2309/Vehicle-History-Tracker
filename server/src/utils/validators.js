const Joi = require('joi');

const addressSchema = Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/);
const vinSchema = Joi.string().min(17).max(17).alphanum().uppercase();
const tokenIdSchema = Joi.string().pattern(/^0x[a-fA-F0-9]{64}$/);

const authSchema = Joi.object({
  wallet: addressSchema.required(),
  signature: Joi.string().required(),
  nonce: Joi.string().required()
});

const garageApplySchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  contactEmail: Joi.string().email().required(),
  metadataURI: Joi.string().uri().allow('')
});

const mintVehicleSchema = Joi.object({
  to: addressSchema.required(),
  normalizedVIN: vinSchema.required(),
  generateQR: Joi.boolean().default(false)
});

const serviceRecordSchema = Joi.object({
  tokenId: tokenIdSchema.required(),
  workType: Joi.string().min(2).max(100).required(),
  summary: Joi.string().min(10).max(1000).required(),
  odometer: Joi.number().min(0).required(),
  ipfsCID: Joi.string().uri().allow('')
});

module.exports = {
  addressSchema,
  vinSchema,
  tokenIdSchema,
  authSchema,
  garageApplySchema,
  mintVehicleSchema,
  serviceRecordSchema
};