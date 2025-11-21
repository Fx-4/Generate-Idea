import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wand2, ThumbsUp, ThumbsDown, TrendingUp, Clock, DollarSign, X, Loader2, Save } from 'lucide-react';
import { geminiService } from '../services/gemini';
import { projectsApi } from '../services/api';

export default function AIIdeaGenerator() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'input' | 'generating' | 'result' | 'evaluating' | 'evaluation'>('input');
  const [userInput, setUserInput] = useState({
    interests: '',
    techStack: '',
    difficulty: 'intermediate' as 'beginner' | 'intermediate' | 'advanced',
    timeAvailable: '',
  });
  const [generatedIdea, setGeneratedIdea] = useState<any>(null);
  const [evaluation, setEvaluation] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleGenerate = async () => {
    setStep('generating');
    try {
      const idea = await geminiService.generateCustomIdea({
        interests: userInput.interests,
        techStack: userInput.techStack,
        difficulty: userInput.difficulty,
      });
      setGeneratedIdea(idea);
      setStep('result');
    } catch (error) {
      console.error('Error generating idea:', error);
      alert('Failed to generate idea. Please try again.');
      setStep('input');
    }
  };

  const handleEvaluate = async () => {
    if (!generatedIdea) return;
    setStep('evaluating');

    try {
      const prompt = `Evaluate this project idea and provide a detailed analysis:

Title: ${generatedIdea.title || 'Custom Project'}
Description: ${generatedIdea.description || generatedIdea.rawText}

Please analyze:
1. **Market Viability** (1-10): How viable is this in the current market?
2. **Learning Value** (1-10): How much will the developer learn?
3. **Portfolio Impact** (1-10): How impressive for portfolio?
4. **Time vs Reward** (1-10): Is the time investment worth it?
5. **Monetization Potential** (1-10): Can this make money?
6. **Technical Complexity** (1-10): How complex technically?

Then provide:
- **Overall Score**: Average of above (X/10)
- **Verdict**: Should build this? (Yes/Maybe/No)
- **Pros**: 3 main advantages
- **Cons**: 3 main challenges
- **Recommendation**: Brief actionable advice

Format nicely with emojis.`;

      const result = await geminiService.chat(prompt);
      setEvaluation(result);
      setStep('evaluation');
    } catch (error) {
      console.error('Error evaluating idea:', error);
      alert('Failed to evaluate idea. Please try again.');
      setStep('result');
    }
  };

  const handleSave = async () => {
    if (!generatedIdea || saving) return;

    setSaving(true);
    try {
      await projectsApi.saveAIGeneratedIdea({
        title: generatedIdea.title || 'AI Generated Idea',
        description: generatedIdea.description || generatedIdea.rawText || '',
        category: 'AI Generated',
        difficulty: userInput.difficulty,
        time_estimate: generatedIdea.timeEstimate || userInput.timeAvailable || 'Unknown',
        tech_stacks: generatedIdea.techStack ? [generatedIdea.techStack] : [],
        apis: [],
        portfolio_score: generatedIdea.portfolioScore || 7,
        monetization_tip: generatedIdea.monetizationTip || '',
        learning_paths: [],
      });

      setSaved(true);
      alert('✅ Idea saved successfully! You can find it in your saved ideas.');
    } catch (error) {
      console.error('Error saving idea:', error);
      alert('❌ Failed to save idea. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const resetGenerator = () => {
    setStep('input');
    setGeneratedIdea(null);
    setEvaluation('');
    setSaved(false);
    setUserInput({
      interests: '',
      techStack: '',
      difficulty: 'intermediate',
      timeAvailable: '',
    });
  };

  return (
    <>
      {/* Trigger Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow"
      >
        <Wand2 className="w-5 h-5" />
        AI Idea Generator
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground p-6 flex items-center justify-between rounded-t-2xl">
                  <div className="flex items-center gap-3">
                    <Wand2 className="w-6 h-6" />
                    <h2 className="text-2xl font-bold">AI Idea Generator</h2>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="hover:bg-white/20 p-2 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Input Form */}
                  {step === 'input' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          What are your interests? 🎯
                        </label>
                        <input
                          type="text"
                          value={userInput.interests}
                          onChange={(e) => setUserInput({ ...userInput, interests: e.target.value })}
                          placeholder="e.g., AI, fitness, finance, gaming"
                          className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent bg-background text-foreground"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Preferred Tech Stack? 💻
                        </label>
                        <input
                          type="text"
                          value={userInput.techStack}
                          onChange={(e) => setUserInput({ ...userInput, techStack: e.target.value })}
                          placeholder="e.g., React, Node.js, Python"
                          className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent bg-background text-foreground"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Difficulty Level 📊
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                          {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                            <button
                              key={level}
                              onClick={() => setUserInput({ ...userInput, difficulty: level })}
                              className={`py-3 rounded-lg font-medium transition-all ${
                                userInput.difficulty === level
                                  ? 'bg-secondary text-secondary-foreground shadow-lg scale-105'
                                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
                              }`}
                            >
                              {level.charAt(0).toUpperCase() + level.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Time Available ⏱️
                        </label>
                        <input
                          type="text"
                          value={userInput.timeAvailable}
                          onChange={(e) => setUserInput({ ...userInput, timeAvailable: e.target.value })}
                          placeholder="e.g., 2 weeks, 1 month"
                          className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent bg-background text-foreground"
                        />
                      </div>

                      <motion.button
                        onClick={handleGenerate}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-4 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center gap-2"
                      >
                        <Sparkles className="w-5 h-5" />
                        Generate My Perfect Idea
                      </motion.button>
                    </motion.div>
                  )}

                  {/* Generating */}
                  {step === 'generating' && (
                    <div className="text-center py-12">
                      <Loader2 className="w-12 h-12 animate-spin text-secondary mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-foreground mb-2">Generating Your Idea...</h3>
                      <p className="text-muted-foreground">AI is crafting the perfect project for you</p>
                    </div>
                  )}

                  {/* Result */}
                  {step === 'result' && generatedIdea && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 p-6 rounded-xl border border-secondary/20">
                        <h3 className="text-2xl font-bold text-foreground mb-3">
                          {generatedIdea.title || '🎯 Your Custom Project Idea'}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {generatedIdea.description || generatedIdea.rawText}
                        </p>
                      </div>

                      {generatedIdea.techStack && (
                        <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
                          <h4 className="font-semibold text-foreground mb-2">💻 Tech Stack</h4>
                          <div className="grid grid-cols-3 gap-2 text-sm">
                            {generatedIdea.techStack.frontend && (
                              <div>
                                <span className="font-medium">Frontend:</span>
                                <p className="text-muted-foreground">{generatedIdea.techStack.frontend}</p>
                              </div>
                            )}
                            {generatedIdea.techStack.backend && (
                              <div>
                                <span className="font-medium">Backend:</span>
                                <p className="text-muted-foreground">{generatedIdea.techStack.backend}</p>
                              </div>
                            )}
                            {generatedIdea.techStack.database && (
                              <div>
                                <span className="font-medium">Database:</span>
                                <p className="text-muted-foreground">{generatedIdea.techStack.database}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {generatedIdea.features && (
                        <div className="bg-accent/10 p-4 rounded-lg border border-accent/20">
                          <h4 className="font-semibold text-foreground mb-2">✨ Key Features</h4>
                          <ul className="space-y-1 text-sm text-muted-foreground">
                            {generatedIdea.features.map((feature: string, idx: number) => (
                              <li key={idx}>• {feature}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div className="flex gap-3">
                          <motion.button
                            onClick={handleSave}
                            disabled={saving || saved}
                            whileHover={{ scale: saving || saved ? 1 : 1.02 }}
                            whileTap={{ scale: saving || saved ? 1 : 0.98 }}
                            className={`flex-1 py-3 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 ${
                              saved
                                ? 'bg-accent text-accent-foreground'
                                : saving
                                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                                : 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground'
                            }`}
                          >
                            {saving ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Saving...
                              </>
                            ) : saved ? (
                              <>
                                <Save className="w-5 h-5" />
                                Saved!
                              </>
                            ) : (
                              <>
                                <Save className="w-5 h-5" />
                                Save This Idea
                              </>
                            )}
                          </motion.button>
                          <motion.button
                            onClick={handleEvaluate}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex-1 py-3 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center gap-2"
                          >
                            <ThumbsUp className="w-5 h-5" />
                            Evaluate
                          </motion.button>
                        </div>
                        <motion.button
                          onClick={resetGenerator}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full py-3 bg-muted text-muted-foreground font-semibold rounded-xl hover:bg-muted/80 transition-colors"
                        >
                          Generate Another Idea
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* Evaluating */}
                  {step === 'evaluating' && (
                    <div className="text-center py-12">
                      <Loader2 className="w-12 h-12 animate-spin text-accent mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-foreground mb-2">Evaluating Your Idea...</h3>
                      <p className="text-muted-foreground">AI is analyzing viability and potential</p>
                    </div>
                  )}

                  {/* Evaluation */}
                  {step === 'evaluation' && evaluation && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="bg-gradient-to-br from-accent/10 to-accent/5 p-6 rounded-xl border border-accent/20">
                        <div className="flex items-center gap-2 mb-4">
                          <TrendingUp className="w-6 h-6 text-accent" />
                          <h3 className="text-xl font-bold text-foreground">AI Evaluation</h3>
                        </div>
                        <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                          {evaluation}
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <motion.button
                          onClick={resetGenerator}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex-1 py-3 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground font-semibold rounded-xl shadow-lg hover:shadow-xl transition-shadow"
                        >
                          Generate New Idea
                        </motion.button>
                        <motion.button
                          onClick={() => setStep('result')}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="py-3 px-6 bg-muted text-muted-foreground font-semibold rounded-xl hover:bg-muted/80 transition-colors"
                        >
                          Back to Idea
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
