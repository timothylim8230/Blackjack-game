import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InvokeLLM } from '@/integrations/Core';
import { Bot, Loader2, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIAssistant({ playerHand, dealerCard, playerTotal, disabled }) {
  const [advice, setAdvice] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const getAdvice = async () => {
    setIsLoading(true);
    try {
      const prompt = `You are a professional blackjack advisor. Based on the following game state, provide concise advice (max 2 sentences):

Player's hand total: ${playerTotal}
Dealer's visible card: ${dealerCard.rank} of ${dealerCard.suit}

Should the player HIT or STAND? Explain why briefly.`;

      const response = await InvokeLLM({ prompt });
      setAdvice(response);
    } catch (error) {
      setAdvice("Unable to get advice right now. Trust your instincts!");
    }
    setIsLoading(false);
  };

  return (
    <Card className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border-indigo-700">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Bot className="w-5 h-5" />
          AI Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={getAdvice}
          disabled={disabled || isLoading}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Lightbulb className="w-4 h-4 mr-2" />
              Get Advice
            </>
          )}
        </Button>
        
        <AnimatePresence mode="wait">
          {advice && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white/10 rounded-lg p-4 backdrop-blur-sm"
            >
              <p className="text-white text-sm leading-relaxed">{advice}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}