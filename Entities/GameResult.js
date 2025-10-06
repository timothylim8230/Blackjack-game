import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Frown, Minus } from 'lucide-react';

export default function GameResult({ result, chipsWon }) {
  if (!result) return null;

  const resultConfig = {
    win: {
      icon: Trophy,
      color: 'text-green-400',
      bgColor: 'from-green-500/20 to-emerald-500/20',
      borderColor: 'border-green-500',
      title: 'You Win!',
      message: `+${chipsWon} chips`
    },
    loss: {
      icon: Frown,
      color: 'text-red-400',
      bgColor: 'from-red-500/20 to-pink-500/20',
      borderColor: 'border-red-500',
      title: 'Dealer Wins',
      message: `${chipsWon} chips`
    },
    push: {
      icon: Minus,
      color: 'text-yellow-400',
      bgColor: 'from-yellow-500/20 to-orange-500/20',
      borderColor: 'border-yellow-500',
      title: 'Push',
      message: 'Bet returned'
    }
  };

  const config = resultConfig[result];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
      className={`bg-gradient-to-r ${config.bgColor} border-2 ${config.borderColor} 
        rounded-2xl p-6 backdrop-blur-sm`}
    >
      <div className="flex flex-col items-center gap-3">
        <Icon className={`w-12 h-12 ${config.color}`} />
        <h2 className={`text-2xl font-bold ${config.color}`}>{config.title}</h2>
        <p className="text-white text-lg font-semibold">{config.message}</p>
      </div>
    </motion.div>
  );
}