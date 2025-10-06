import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { GameHistory } from '@/entities/GameHistory';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Coins, History, ShoppingCart, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import ChipSelector from '../components/game/ChipSelector';
import GameControls from '../components/game/GameControls';
import HandDisplay from '../components/game/HandDisplay';
import AIAssistant from '../components/game/AIAssistant';
import GameResult from '../components/game/GameResult';

// Game utilities
const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const drawCard = () => ({
  suit: suits[Math.floor(Math.random() * suits.length)],
  rank: ranks[Math.floor(Math.random() * ranks.length)]
});

const getCardValue = (card) => {
  if (card.rank === 'A') return 11;
  if (['J', 'Q', 'K'].includes(card.rank)) return 10;
  return parseInt(card.rank);
};

const calculateHandTotal = (hand) => {
  let total = 0;
  let aces = 0;

  hand.forEach(card => {
    const value = getCardValue(card);
    total += value;
    if (card.rank === 'A') aces++;
  });

  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }

  return total;
};

export default function GamePage() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [gameState, setGameState] = useState('betting');
  const [playerHand, setPlayerHand] = useState([]);
  const [dealerHand, setDealerHand] = useState([]);
  const [currentBet, setCurrentBet] = useState(0);
  const [gameResult, setGameResult] = useState(null);
  const [chipsWon, setChipsWon] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await User.me();
      if (!userData.chips) {
        await User.updateMyUserData({ chips: 500, total_games_played: 0, games_won: 0 });
        userData.chips = 500;
        userData.total_games_played = 0;
        userData.games_won = 0;
      }
      setUser(userData);
    } catch (error) {
      await User.login();
    }
    setIsLoading(false);
  };

  const handleDeal = async () => {
    if (currentBet === 0 || currentBet > user.chips) return;
    
    setIsProcessing(true);
    setGameResult(null);
    
    const newPlayerHand = [drawCard(), drawCard()];
    const newDealerHand = [drawCard()];
    
    setPlayerHand(newPlayerHand);
    setDealerHand(newDealerHand);
    setGameState('player-turn');
    
    await User.updateMyUserData({ chips: user.chips - currentBet });
    setUser(prev => ({ ...prev, chips: prev.chips - currentBet }));
    
    setIsProcessing(false);
  };

  const handleHit = () => {
    const newHand = [...playerHand, drawCard()];
    setPlayerHand(newHand);
    
    const total = calculateHandTotal(newHand);
    if (total > 21) {
      endGame(newHand, dealerHand, 'loss');
    }
  };

  const handleStand = async () => {
    setIsProcessing(true);
    setGameState('dealer-turn');
    
    let newDealerHand = [...dealerHand];
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    while (calculateHandTotal(newDealerHand) < 17) {
      newDealerHand = [...newDealerHand, drawCard()];
      setDealerHand(newDealerHand);
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    const dealerTotal = calculateHandTotal(newDealerHand);
    const playerTotal = calculateHandTotal(playerHand);
    
    let result;
    if (dealerTotal > 21 || playerTotal > dealerTotal) {
      result = 'win';
    } else if (playerTotal === dealerTotal) {
      result = 'push';
    } else {
      result = 'loss';
    }
    
    endGame(playerHand, newDealerHand, result);
  };

  const endGame = async (finalPlayerHand, finalDealerHand, result) => {
    setGameState('game-over');
    setGameResult(result);
    
    let chips = 0;
    if (result === 'win') {
      chips = currentBet * 2;
    } else if (result === 'push') {
      chips = currentBet;
    }
    
    const netChips = chips - currentBet;
    setChipsWon(netChips);
    
    const playerTotal = calculateHandTotal(finalPlayerHand);
    const dealerTotal = calculateHandTotal(finalDealerHand);
    
    await GameHistory.create({
      player_hand: finalPlayerHand,
      dealer_hand: finalDealerHand,
      player_total: playerTotal,
      dealer_total: dealerTotal,
      bet_amount: currentBet,
      result: result,
      chips_won: netChips
    });
    
    await User.updateMyUserData({
      chips: user.chips + chips,
      total_games_played: (user.total_games_played || 0) + 1,
      games_won: (user.games_won || 0) + (result === 'win' ? 1 : 0)
    });
    
    setUser(prev => ({
      ...prev,
      chips: prev.chips + chips,
      total_games_played: (prev.total_games_played || 0) + 1,
      games_won: (prev.games_won || 0) + (result === 'win' ? 1 : 0)
    }));
    
    setIsProcessing(false);
  };

  const handleNewGame = () => {
    setPlayerHand([]);
    setDealerHand([]);
    setCurrentBet(0);
    setGameState('betting');
    setGameResult(null);
    setChipsWon(0);
  };

  const handleLogout = async () => {
    await User.logout();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  const playerTotal = calculateHandTotal(playerHand);
  const dealerTotal = calculateHandTotal(dealerHand);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMzIzMjMiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTIwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20" />
      
      <div className="relative z-10 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              Blackjack
            </h1>
            
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 px-6 py-3 rounded-xl shadow-lg flex items-center gap-2">
                <Coins className="w-5 h-5 text-white" />
                <span className="text-white font-bold text-lg">{user?.chips || 0}</span>
              </div>
              
              <Link to={createPageUrl('History')}>
                <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                  <History className="w-4 h-4 mr-2" />
                  History
                </Button>
              </Link>
              
              <Link to={createPageUrl('BuyChips')}>
                <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Buy Chips
                </Button>
              </Link>
              
              <Button 
                variant="outline" 
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <div className="bg-gradient-to-br from-emerald-800 to-emerald-900 rounded-3xl p-8 shadow-2xl border-8 border-amber-900/50">
                <div className="space-y-8">
                  <HandDisplay
                    hand={dealerHand}
                    total={dealerTotal}
                    label="Dealer"
                    hideFirstCard={gameState === 'player-turn'}
                    isDealer={true}
                  />

                  <div className="flex justify-center py-4">
                    <AnimatePresence mode="wait">
                      {gameResult && (
                        <GameResult result={gameResult} chipsWon={chipsWon} />
                      )}
                    </AnimatePresence>
                  </div>

                  <HandDisplay
                    hand={playerHand}
                    total={playerTotal}
                    label="Your Hand"
                  />

                  <div className="flex justify-center">
                    {gameState === 'betting' && (
                      <ChipSelector
                        selectedBet={currentBet}
                        onBetChange={setCurrentBet}
                        maxBet={user?.chips || 0}
                        disabled={isProcessing}
                      />
                    )}
                    
                    <GameControls
                      gameState={gameState}
                      onHit={handleHit}
                      onStand={handleStand}
                      onDeal={handleDeal}
                      onNewGame={handleNewGame}
                      disabled={isProcessing || (gameState === 'betting' && currentBet === 0)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 shadow-xl border border-gray-700">
                <h3 className="text-xl font-bold text-white mb-4">Your Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Games Played</span>
                    <span className="text-white font-semibold">{user?.total_games_played || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Games Won</span>
                    <span className="text-green-400 font-semibold">{user?.games_won || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Win Rate</span>
                    <span className="text-yellow-400 font-semibold">
                      {user?.total_games_played > 0 
                        ? `${((user.games_won / user.total_games_played) * 100).toFixed(1)}%`
                        : '0%'
                      }
                    </span>
                  </div>
                </div>
              </div>

              {gameState === 'player-turn' && playerHand.length > 0 && dealerHand.length > 0 && (
                <AIAssistant
                  playerHand={playerHand}
                  dealerCard={dealerHand[0]}
                  playerTotal={playerTotal}
                  disabled={isProcessing}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
