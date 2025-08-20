const { IPFSHTTPClient } = require('ipfs-http-client');
const { create } = require('ipfs-http-client');
const { ipfsApiKey, ipfsApiSecret } = require('../config/env');

class IPFSService {
  constructor() {
    this.client = null;
    this.init();
  }

  init() {
    try {
      if (ipfsApiKey && ipfsApiSecret) {
        // Use Infura or other IPFS service with auth
        this.client = create({
          host: 'ipfs.infura.io',
          port: 5001,
          protocol: 'https',
          headers: {
            authorization: `Basic ${Buffer.from(`${ipfsApiKey}:${ipfsApiSecret}`).toString('base64')}`
          }
        });
      } else {
        // Use local IPFS node
        this.client = create({
          host: 'localhost',
          port: 5001,
          protocol: 'http'
        });
      }
    } catch (error) {
      console.warn('IPFS client initialization failed:', error.message);
    }
  }

  async pinFile(buffer) {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    try {
      const result = await this.client.add(buffer);
      await this.client.pin.add(result.cid);
      return result.cid.toString();
    } catch (error) {
      throw new Error(`IPFS pinning failed: ${error.message}`);
    }
  }

  async pinJSON(json) {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    try {
      const result = await this.client.add(JSON.stringify(json));
      await this.client.pin.add(result.cid);
      return result.cid.toString();
    } catch (error) {
      throw new Error(`IPFS JSON pinning failed: ${error.message}`);
    }
  }

  async getFile(cid) {
    if (!this.client) {
      throw new Error('IPFS client not initialized');
    }

    try {
      const chunks = [];
      for await (const chunk of this.client.cat(cid)) {
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    } catch (error) {
      throw new Error(`IPFS file retrieval failed: ${error.message}`);
    }
  }
}

module.exports = new IPFSService();