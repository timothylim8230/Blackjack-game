import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Coins, CheckCircle, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const chipPackages = [
  { amount: 100, price: '$0.99', popular: false },
  { amount: 500, price: '$3.99', popular: true },
  { amount: 1000, price: '$6.99', popular: false },
  { amount: 5000, price: '$24.99', popular: false }
];

export default function BuyChipsPage() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseComplete, setPurchaseComplete] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await User.me();
    setUser(userData);
    setIsLoading(false);
  };

  const handlePurchase = async (amount) => {
    setPurchasing(true);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newChips = (user?.chips || 0) + amount;
    await User.updateMyUserData({ chips: newChips });
    setUser(prev => ({ ...prev, chips: newChips }));
    
    setPurchasing(false);
    setPurchaseComplete(true);
    
    setTimeout(() => {
      setPurchaseComplete(false);
    }, 3000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Game')}>
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Game
              </Button>
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold text-white">Buy Chips</h1>
          </div>
          
          <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 px-6 py-3 rounded-xl shadow-lg flex items-center gap-2">
            <Coins className="w-5 h-5 text-white" />
            <span className="text-white font-bold text-lg">{user?.chips || 0}</span>
          </div>
        </div>

        {purchaseComplete && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 bg-green-900/50 border-2 border-green-500 rounded-xl p-4 flex items-center gap-3"
          >
            <CheckCircle className="w-6 h-6 text-green-400" />
            <p className="text-white font-semibold">Purchase successful! Chips added to your balance.</p>
          </motion.div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {chipPackages.map((pkg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`relative overflow-hidden ${
                pkg.popular 
                  ? 'bg-gradient-to-br from-yellow-900/50 to-yellow-800/50 border-yellow-500 border-2' 
                  : 'bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-gray-700'
              }`}>
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-yellow-500 text-gray-900 px-3 py-1 text-xs font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    POPULAR
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-white text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Coins className="w-6 h-6 text-yellow-400" />
                      <span className="text-3xl font-bold">{pkg.amount}</span>
                    </div>
                    <p className="text-gray-400 text-sm">chips</p>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{pkg.price}</p>
                  </div>
                  <Button
                    onClick={() => handlePurchase(pkg.amount)}
                    disabled={purchasing}
                    className={`w-full ${
                      pkg.popular
                        ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700'
                        : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'
                    } text-white font-semibold py-6`}
                  >
                    {purchasing ? 'Processing...' : 'Purchase'}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card className="bg-white/5 backdrop-blur-lg border-white/10">
          <CardHeader>
            <CardTitle className="text-white">How it Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-300">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold">1</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Select a Package</h3>
                <p className="text-sm">Choose the chip package that best suits your playing style.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold">2</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Instant Delivery</h3>
                <p className="text-sm">Chips are immediately added to your account - no waiting!</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold">3</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Start Playing</h3>
                <p className="text-sm">Head back to the game and use your new chips at the table.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}