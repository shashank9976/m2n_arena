import { useState, useEffect, useMemo } from 'react';
import { X, ArrowRight, Clock, CheckCircle, ExternalLink, Copy } from 'lucide-react';
import { NFT } from '../contexts/NFTContext';
import { listCoins, createShift, getShiftStatus } from '../lib/api';
import { useNFT } from '../contexts/NFTContext';

interface PaymentModalProps {
  nft: NFT;
  onClose: () => void;
}

interface PaymentStep {
  id: string;
  title: string;
  status: 'pending' | 'active' | 'completed';
}

export default function PaymentModal({ nft, onClose }: PaymentModalProps) {
  const { wallet } = useNFT();
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');
  const [currentStep, setCurrentStep] = useState(0);
  const [paymentAddress, setPaymentAddress] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(900); // 15 minutes
  const [coins, setCoins] = useState<{symbol:string; name:string}[]>([]);
  const [shiftId, setShiftId] = useState<string>('');
  const [status, setStatus] = useState<string>('pending');

  useEffect(() => {
    (async () => {
      try {
        const data = await listCoins();
        const mapped = (data?.coins || data || []).map((c: any) => ({ symbol: c.symbol || c.code || c, name: c.name || c.symbol || c }));
        setCoins(mapped);
        if (mapped.length) setSelectedCrypto(mapped[0].symbol);
      } catch {
        // fallback minimal set
        setCoins([{symbol:'BTC', name:'Bitcoin'}, {symbol:'ETH', name:'Ethereum'}, {symbol:'USDC', name:'USD Coin'}]);
      }
    })();
  }, []);

  const rateBySymbol = useMemo(() => ({ BTC: 0.000045, ETH: 0.0012, USDC: 2.5, LTC: 0.035, XMR: 0.015 }), []);

  const steps: PaymentStep[] = [
    { id: 'select', title: 'Select Payment Method', status: 'completed' },
    { id: 'payment', title: 'Send Payment', status: 'active' },
    { id: 'confirm', title: 'Confirm Transaction', status: 'pending' },
    { id: 'complete', title: 'Complete Purchase', status: 'pending' }
  ];

  useEffect(() => {
    const rate = rateBySymbol[selectedCrypto as keyof typeof rateBySymbol] ?? 0.001;
    const amount = (parseFloat(nft.price) * rate).toFixed(8);
    setPaymentAmount(amount);
  }, [selectedCrypto, nft.price, rateBySymbol]);

  useEffect(() => {
    // Countdown timer
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const selectedCryptoData = coins.find(c => c.symbol === selectedCrypto) || { symbol: selectedCrypto, name: selectedCrypto } as any;

  const startPayment = async () => {
    const payload = {
      toCurrency: nft.currency,
      fromCurrency: selectedCrypto,
      amount: nft.price,
      buyerAddress: wallet,
      tokenId: nft.tokenId
    };
    try {
      const res = await createShift(payload);
      setShiftId(res?.id || res?.shiftId || '');
      setPaymentAddress(res?.depositAddress || res?.address || '');
      setCurrentStep(1);
    } catch (e) {
      console.error(e);
    }
  };

  const checkStatus = async () => {
    if (!shiftId) return;
    try {
      const res = await getShiftStatus(shiftId);
      const s = res?.status || res?.state || 'pending';
      setStatus(s);
      if (s === 'complete' || s === 'completed' || s === 'success') {
        setCurrentStep(3);
      } else if (s === 'processing' || s === 'confirming') {
        setCurrentStep(2);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Purchase NFT</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step.status === 'completed' ? 'bg-green-500 text-white' :
                  step.status === 'active' ? 'bg-purple-600 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {step.status === 'completed' ? <CheckCircle className="w-4 h-4" /> : index + 1}
                </div>
                <span className="ml-2 text-sm font-medium text-gray-700">{step.title}</span>
                {index < steps.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-gray-400 mx-4" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* NFT Summary */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <img 
              src={nft.image} 
              alt={nft.title}
              className="w-16 h-16 object-cover rounded-lg"
            />
            <div>
              <h3 className="font-semibold text-gray-900">{nft.title}</h3>
              <p className="text-gray-600">Price: {nft.price} {nft.currency}</p>
            </div>
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Choose Payment Cryptocurrency</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {coins.map((crypto) => (
              <button
                key={crypto.symbol}
                onClick={() => setSelectedCrypto(crypto.symbol)}
                className={`p-4 border-2 rounded-lg transition-all ${
                  selectedCrypto === crypto.symbol
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold">{crypto.symbol}</div>
                <div className="text-sm text-gray-600">{crypto.name}</div>
                <div className="text-sm font-medium mt-1">{crypto.symbol}</div>
              </button>
            ))}
          </div>

          {/* Payment Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-blue-900">Payment Instructions</h4>
              <div className="flex items-center text-orange-600">
                <Clock className="w-4 h-4 mr-1" />
                <span className="font-semibold">{formatTime(timeRemaining)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-900 mb-2">
                  Send exactly this amount:
                </label>
                <div className="flex items-center bg-white border border-blue-200 rounded-lg p-3">
                  <span className="flex-1 font-mono">{paymentAmount} {selectedCrypto}</span>
                  <button
                    onClick={() => copyToClipboard(paymentAmount)}
                    className="ml-2 p-2 text-blue-600 hover:text-blue-700"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-900 mb-2">
                  To this {selectedCrypto} address:
                </label>
                <div className="flex items-center bg-white border border-blue-200 rounded-lg p-3">
                  <span className="flex-1 font-mono text-sm break-all">{paymentAddress}</span>
                  <button
                    onClick={() => copyToClipboard(paymentAddress)}
                    className="ml-2 p-2 text-blue-600 hover:text-blue-700"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Important:</strong> Send the exact amount to the exact address. 
                Any deviation may result in loss of funds.
              </p>
            </div>
          </div>

          {/* Status Check */}
            <div className="mt-6 text-center space-y-3">
            <p className="text-gray-600 mb-4">
              {shiftId ? `Status: ${status}` : 'Waiting to create payment...'}
            </p>
            <div className="flex items-center justify-center space-x-4">
              {!shiftId ? (
                <button onClick={startPayment} className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                  Create Payment
                </button>
              ) : (
                <button onClick={checkStatus} className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                  Check Payment Status
                </button>
              )}
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors flex items-center">
                <ExternalLink className="w-4 h-4 mr-2" />
                View on Explorer
              </button>
            </div>
          </div>

          {/* Footer Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h5 className="font-semibold text-gray-900 mb-2">How it works:</h5>
            <ol className="text-sm text-gray-600 space-y-1">
              <li>1. Send the exact amount of {selectedCrypto} to the provided address</li>
              <li>2. SideShift will automatically convert it to {nft.currency}</li>
              <li>3. The NFT will be transferred to your wallet</li>
              <li>4. Creator receives payment minus platform fees</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}