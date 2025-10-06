import React, { useState, useEffect } from 'react';
import { GameHistory } from '@/entities/GameHistory';
import { User } from '@/entities/User';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, TrendingUp, Trophy, Target } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export default function HistoryPage() {
  const [games, setGames] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [gamesData, userData] = await Promise.all([
      GameHistory.list('-created_date'),
      User.me()
    ]);
    setGames(gamesData);
    setUser(userData);
    setIsLoading(false);
  };

  const totalBet = games.reduce((sum, game) => sum + game.bet_amount, 0);
  const totalWon = games.reduce((sum, game) => sum + (game.chips_won > 0 ? game.chips_won : 0), 0);
  const totalLost = games.reduce((sum, game) => sum + (game.chips_won < 0 ? Math.abs(game.chips_won) : 0), 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Game')}>
              <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Game
              </Button>
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold text-white">Game History</h1>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-900/50 to-blue-800/50 border-blue-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Target className="w-5 h-5" />
                Total Games
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-white">{games.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-900/50 to-green-800/50 border-green-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Win Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-white">
                {user?.total_games_played > 0 
                  ? `${((user.games_won / user.total_games_played) * 100).toFixed(1)}%`
                  : '0%'
                }
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-900/50 to-yellow-800/50 border-yellow-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Total Won
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-white">+{totalWon}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-900/50 to-red-800/50 border-red-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 rotate-180" />
                Total Lost
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-white">-{totalLost}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/5 backdrop-blur-lg border-white/10">
          <CardHeader>
            <CardTitle className="text-white text-xl">Recent Games</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {games.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No games played yet. Start playing to see your history!</p>
              ) : (
                games.map((game, index) => (
                  <motion.div
                    key={game.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-xl border-2 ${
                      game.result === 'win' 
                        ? 'bg-green-900/20 border-green-700' 
                        : game.result === 'push'
                        ? 'bg-yellow-900/20 border-yellow-700'
                        : 'bg-red-900/20 border-red-700'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            game.result === 'win'
                              ? 'bg-green-500 text-white'
                              : game.result === 'push'
                              ? 'bg-yellow-500 text-white'
                              : 'bg-red-500 text-white'
                          }`}>
                            {game.result.charAt(0).toUpperCase() + game.result.slice(1)}
                          </span>
                          <span className="text-gray-400 text-sm">
                            {format(new Date(game.created_date), 'MMM d, yyyy h:mm a')}
                          </span>
                        </div>
                        <div className="flex gap-6 text-sm">
                          <div>
                            <span className="text-gray-400">Your Hand: </span>
                            <span className="text-white font-semibold">{game.player_total}</span>
                          </div>
                          <div>
                            <span className="text-gray-400">Dealer: </span>
                            <span className="text-white font-semibold">{game.dealer_total}</span>
                          </div>
                          <div>
                            <span className="text-gray-400">Bet: </span>
                            <span className="text-white font-semibold">{game.bet_amount}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${
                          game.result === 'win'
                            ? 'text-green-400'
                            : game.result === 'push'
                            ? 'text-yellow-400'
                            : 'text-red-400'
                        }`}>
                          {game.chips_won > 0 ? '+' : ''}{game.chips_won}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}