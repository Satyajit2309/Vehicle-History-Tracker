const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const { baseUrl, qrAssetDir } = require('../config/env');

class QRService {
  constructor() {
    this.qrDir = path.resolve(qrAssetDir);
    this.ensureDirExists();
  }

  ensureDirExists() {
    if (!fs.existsSync(this.qrDir)) {
      fs.mkdirSync(this.qrDir, { recursive: true });
    }
  }

  async generateQR(tokenId) {
    try {
      const url = `${baseUrl}/api/vehicles/${tokenId}`;
      const filename = `${tokenId}.png`;
      const filepath = path.join(this.qrDir, filename);
      
      await QRCode.toFile(filepath, url, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      return `${baseUrl}/static/qrcodes/${filename}`;
    } catch (error) {
      throw new Error(`QR generation failed: ${error.message}`);
    }
  }

  async generateQRBuffer(content) {
    try {
      return await QRCode.toBuffer(content, {
        width: 300,
        margin: 2
      });
    } catch (error) {
      throw new Error(`QR buffer generation failed: ${error.message}`);
    }
  }
}

module.exports = new QRService();