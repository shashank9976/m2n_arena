const axios = require('axios');

class SideShiftService {
  constructor() {
    this.baseURL = process.env.SIDESHIFT_BASE_URL || 'https://sideshift.ai/api/v2';
    this.secret = process.env.SIDESHIFT_SECRET;
    this.affiliateId = process.env.SIDESHIFT_AFFILIATE_ID;
  }

  /**
   * Get supported coins and networks
   */
  async getSupportedCoins() {
    try {
      const response = await axios.get(`${this.baseURL}/coins`);
      return response.data;
    } catch (error) {
      console.error('Error fetching supported coins:', error.response?.data || error.message);
      throw new Error('Failed to fetch supported coins');
    }
  }

  /**
   * Get coin information
   */
  async getCoinInfo(coin) {
    try {
      const response = await axios.get(`${this.baseURL}/coins/${coin}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching coin info for ${coin}:`, error.response?.data || error.message);
      throw new Error(`Failed to fetch coin info for ${coin}`);
    }
  }

  /**
   * Create a variable rate shift for flexible payments
   */
  async createVariableShift(shiftData, userIP) {
    try {
      const payload = {
        depositCoin: shiftData.depositCoin,
        depositNetwork: shiftData.depositNetwork,
        settleCoin: shiftData.settleCoin,
        settleNetwork: shiftData.settleNetwork,
        settleAddress: shiftData.settleAddress,
        refundAddress: shiftData.refundAddress,
        affiliateId: this.affiliateId
      };

      const response = await axios.post(`${this.baseURL}/shifts/variable`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'x-sideshift-secret': this.secret,
          'x-user-ip': userIP
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error creating variable shift:', error.response?.data || error.message);
      throw new Error('Failed to create payment shift');
    }
  }

  /**
   * Create a fixed rate shift for exact amounts
   */
  async createFixedShift(shiftData, userIP) {
    try {
      const payload = {
        depositCoin: shiftData.depositCoin,
        depositNetwork: shiftData.depositNetwork,
        settleCoin: shiftData.settleCoin,
        settleNetwork: shiftData.settleNetwork,
        settleAddress: shiftData.settleAddress,
        depositAmount: shiftData.depositAmount,
        refundAddress: shiftData.refundAddress,
        affiliateId: this.affiliateId
      };

      const response = await axios.post(`${this.baseURL}/shifts/fixed`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'x-sideshift-secret': this.secret,
          'x-user-ip': userIP
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error creating fixed shift:', error.response?.data || error.message);
      throw new Error('Failed to create payment shift');
    }
  }

  /**
   * Get shift status
   */
  async getShiftStatus(shiftId) {
    try {
      const response = await axios.get(`${this.baseURL}/shifts/${shiftId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching shift status for ${shiftId}:`, error.response?.data || error.message);
      throw new Error('Failed to fetch shift status');
    }
  }

  /**
   * Get shift quote for pricing
   */
  async getShiftQuote(quoteData) {
    try {
      const params = new URLSearchParams({
        depositCoin: quoteData.depositCoin,
        depositNetwork: quoteData.depositNetwork,
        settleCoin: quoteData.settleCoin,
        settleNetwork: quoteData.settleNetwork,
        depositAmount: quoteData.depositAmount
      });

      const response = await axios.get(`${this.baseURL}/shifts/quote?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching shift quote:', error.response?.data || error.message);
      throw new Error('Failed to fetch shift quote');
    }
  }

  /**
   * Get affiliate information
   */
  async getAffiliateInfo() {
    try {
      const response = await axios.get(`${this.baseURL}/affiliate`, {
        headers: {
          'x-sideshift-secret': this.secret
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching affiliate info:', error.response?.data || error.message);
      throw new Error('Failed to fetch affiliate info');
    }
  }

  /**
   * Monitor shift status with polling
   */
  async monitorShift(shiftId, onStatusChange, maxAttempts = 60) {
    let attempts = 0;
    
    const pollInterval = setInterval(async () => {
      try {
        attempts++;
        const shift = await this.getShiftStatus(shiftId);
        
        if (shift.status === 'settled' || shift.status === 'failed' || shift.status === 'expired') {
          clearInterval(pollInterval);
          onStatusChange(shift);
        } else if (attempts >= maxAttempts) {
          clearInterval(pollInterval);
          onStatusChange({ status: 'timeout', shiftId });
        }
      } catch (error) {
        console.error(`Error monitoring shift ${shiftId}:`, error.message);
        if (attempts >= maxAttempts) {
          clearInterval(pollInterval);
          onStatusChange({ status: 'error', shiftId, error: error.message });
        }
      }
    }, 5000); // Poll every 5 seconds

    return pollInterval;
  }
}

module.exports = new SideShiftService();
